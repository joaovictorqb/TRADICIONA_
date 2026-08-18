import { IntegrationAdapter, AdapterTestResult } from './IntegrationAdapter.ts';
import { IFoodAdapter } from './IFoodAdapter.ts';
import { Food99Adapter } from './Food99Adapter.ts';
import { AiqfomeAdapter } from './AiqfomeAdapter.ts';
import { WhatsAppAdapter } from './WhatsAppAdapter.ts';
import { Order, OrderPlatform, OrderStatus, IntegrationCredentials } from '../../types/index.ts';
import { db } from '../db.ts';
import { eventStream } from '../services/EventStream.ts';

export class IntegrationManager {
  private adapters: Map<OrderPlatform, IntegrationAdapter> = new Map();
  private pollingTimer: NodeJS.Timeout | null = null;
  private isPollingRunning: boolean = false;

  constructor() {
    this.initializeAdapters();
    this.startBackgroundPolling();
  }

  private initializeAdapters(): void {
    const settings = db.getSettings();
    this.adapters.set('IFOOD', new IFoodAdapter(settings.integrations.IFOOD));
    this.adapters.set('99FOOD', new Food99Adapter(settings.integrations['99FOOD']));
    this.adapters.set('AIQFOME', new AiqfomeAdapter(settings.integrations.AIQFOME));
    this.adapters.set('WHATSAPP', new WhatsAppAdapter(settings.integrations.WHATSAPP));
  }

  public getAdapter(platform: OrderPlatform): IntegrationAdapter | undefined {
    return this.adapters.get(platform);
  }

  public reloadCredentials(): void {
    const settings = db.getSettings();
    Object.entries(settings.integrations).forEach(([plat, creds]) => {
      const adapter = this.adapters.get(plat as OrderPlatform);
      if (adapter) {
        adapter.updateCredentials(creds);
      }
    });
  }

  /**
   * Resilient Background Heartbeat & Fallback Polling
   * Queries pending events from marketplace APIs every 30-45s
   * Ensures no order is lost if Webhooks fail or are delayed.
   */
  public startBackgroundPolling(): void {
    if (this.pollingTimer) clearInterval(this.pollingTimer);

    this.pollingTimer = setInterval(async () => {
      if (this.isPollingRunning) return;
      const settings = db.getSettings();
      if (!settings.fallbackPollingActive) return;

      this.isPollingRunning = true;
      try {
        for (const [platform, adapter] of this.adapters.entries()) {
          const creds = settings.integrations[platform];
          if (!creds?.enabled) continue;

          const events = await adapter.fetchPendingEvents();
          if (events && events.length > 0) {
            const processedIds: string[] = [];
            for (const ev of events) {
              const res = await adapter.handleWebhook(ev.orderPayload);
              if (res.success && res.order) {
                processedIds.push(ev.eventId);
                eventStream.broadcast('NEW_ORDER', res.order);
              }
            }
            if (processedIds.length > 0) {
              await adapter.acknowledgeEvents(processedIds);
            }
          }
        }
      } catch (err: any) {
        db.addLog({
          level: 'WARN',
          category: 'POLLING',
          message: `Erro durante ciclo de polling de fallback: ${err.message}`
        });
      } finally {
        this.isPollingRunning = false;
      }
    }, 35000); // every 35 seconds
  }

  public async testConnection(platform: OrderPlatform): Promise<AdapterTestResult> {
    const adapter = this.adapters.get(platform);
    if (!adapter) {
      return { success: false, message: `Adapter não encontrado para ${platform}`, latencyMs: 0 };
    }
    const result = await adapter.testConnection();
    // Update credentials status in settings
    const settings = db.getSettings();
    if (settings.integrations[platform]) {
      settings.integrations[platform].status = result.success ? 'CONECTADO' : 'ERRO';
      settings.integrations[platform].lastSyncAt = new Date().toISOString();
      if (!result.success) {
        settings.integrations[platform].errorMessage = result.message;
      } else {
        settings.integrations[platform].errorMessage = undefined;
      }
    }
    return result;
  }

  public async notifyStatusChangeToMarketplace(order: Order, newStatus: OrderStatus, reason?: string): Promise<void> {
    // 1. Notify platform adapter (e.g. iFood, 99Food, Aiqfome, WhatsApp)
    const adapter = this.adapters.get(order.platform);
    if (adapter) {
      await adapter.updateOrderStatus(order.externalOrderId, newStatus, reason);
    }

    // 2. If WhatsApp automatic customer notification is enabled in settings, notify customer regardless of source channel
    const settings = db.getSettings();
    if (settings.whatsapp.enabled && order.platform !== 'WHATSAPP') {
      const whatsappAdapter = this.adapters.get('WHATSAPP') as WhatsAppAdapter | undefined;
      if (whatsappAdapter) {
        await whatsappAdapter.sendCustomerStatusNotification(order, newStatus, reason);
      }
    }
  }

  public async handleIncomingWebhook(platform: OrderPlatform, payload: any, signature?: string): Promise<{ success: boolean; order?: Order; isDuplicate?: boolean; error?: string }> {
    const adapter = this.adapters.get(platform);
    if (!adapter) {
      return { success: false, error: `Plataforma não suportada: ${platform}` };
    }

    const result = await adapter.handleWebhook(payload, signature);
    if (result.success && result.order) {
      if (result.order.status === 'CANCELADO') {
        eventStream.broadcast('ORDER_CANCELLED', result.order);
      } else if (!result.isDuplicate) {
        eventStream.broadcast('NEW_ORDER', result.order);
      }
    }
    return result;
  }
}

export const integrationManager = new IntegrationManager();
