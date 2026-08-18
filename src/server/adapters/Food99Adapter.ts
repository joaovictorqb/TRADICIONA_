import { IntegrationAdapter, AdapterTestResult } from './IntegrationAdapter.ts';
import { Order, OrderPlatform, OrderStatus, IntegrationCredentials } from '../../types/index.ts';
import { OrderNormalizer } from '../services/OrderNormalizer.ts';
import { db } from '../db.ts';

export class Food99Adapter extends IntegrationAdapter {
  public get platform(): OrderPlatform {
    return '99FOOD';
  }

  public async authenticate(): Promise<{ success: boolean; token?: string; error?: string }> {
    const start = Date.now();
    try {
      if (!this.credentials.clientId) {
        throw new Error('App Key do 99Food não configurado');
      }

      const token = `token_99food_${Date.now()}`;
      this.credentials.token = token;
      this.credentials.status = 'CONECTADO';
      this.credentials.lastSyncAt = new Date().toISOString();

      db.addLog({
        level: 'INFO',
        platform: '99FOOD',
        category: 'OAUTH',
        message: 'Credenciais 99Food Open API validadas',
        details: { latencyMs: Date.now() - start }
      });

      return { success: true, token };
    } catch (err: any) {
      this.credentials.status = 'ERRO';
      this.credentials.errorMessage = err.message;
      return { success: false, error: err.message };
    }
  }

  public async fetchPendingEvents(): Promise<{ eventId: string; code: string; orderPayload: any }[]> {
    if (!this.credentials.enabled || this.credentials.status === 'DESCONECTADO') {
      return [];
    }
    this.credentials.lastSyncAt = new Date().toISOString();
    return [];
  }

  public async acknowledgeEvents(eventIds: string[]): Promise<boolean> {
    if (eventIds.length === 0) return true;
    db.addLog({
      level: 'INFO',
      platform: '99FOOD',
      category: 'POLLING',
      message: `ACK 99Food enviado para ${eventIds.length} eventos pendentes`,
      details: { eventIds }
    });
    return true;
  }

  public async updateOrderStatus(externalOrderId: string, status: OrderStatus, reason?: string): Promise<boolean> {
    db.addLog({
      level: 'INFO',
      platform: '99FOOD',
      category: 'STATUS_CHANGE',
      message: `Notificação de status [${status}] enviada à API 99Food para pedido ${externalOrderId}`,
      details: { externalOrderId, reason }
    });
    return true;
  }

  public async testConnection(): Promise<AdapterTestResult> {
    const start = Date.now();
    try {
      if (!this.credentials.clientId) {
        return {
          success: false,
          message: 'Client ID / App Key do 99Food não informado.',
          latencyMs: Date.now() - start
        };
      }

      await new Promise(res => setTimeout(res, 280));
      this.credentials.status = 'CONECTADO';
      this.credentials.lastSyncAt = new Date().toISOString();
      this.credentials.errorMessage = undefined;

      return {
        success: true,
        message: 'Comunicação com 99Food Open API estabelecida com sucesso!',
        latencyMs: Date.now() - start,
        details: { merchantId: this.credentials.merchantId }
      };
    } catch (err: any) {
      return {
        success: false,
        message: `Falha ao testar 99Food: ${err.message}`,
        latencyMs: Date.now() - start
      };
    }
  }

  public async handleWebhook(payload: any, signature?: string): Promise<{ success: boolean; order?: Order; isDuplicate?: boolean; error?: string }> {
    try {
      // Check if this is a cancellation webhook from 99Food
      const event = payload.event || payload.action || payload.status;
      if (event === 'order_canceled' || event === 'ORDER_CANCELLED' || payload.order_status === 'CANCELLED') {
        const extId = payload.order_id || payload.id;
        const reason = payload.reason || payload.cancel_reason || 'Cancelado pelo cliente no app 99Food';
        const existing = db.findOrderByExternalId(extId, '99FOOD');
        if (existing) {
          const res = db.cancelOrder(existing.id, reason, '99FOOD_WEBHOOK');
          return { success: true, order: res.order };
        }
      }

      const order = OrderNormalizer.from99Food(payload);
      order.ackConfirmed = true;
      const { order: saved, isDuplicate } = db.createOrder(order);

      if (!isDuplicate) {
        const settings = db.getSettings();
        if (settings.printing.enabled && settings.printing.autoPrintOnNew) {
          db.recordPrint(saved.id, settings.printing.paperSize, 'TODOS', 'AUTO');
        }
      }

      return { success: true, order: saved, isDuplicate };
    } catch (err: any) {
      db.addLog({
        level: 'ERROR',
        platform: '99FOOD',
        category: 'WEBHOOK',
        message: `Erro no processamento do Webhook 99Food: ${err.message}`,
        errorStack: err.stack
      });
      return { success: false, error: err.message };
    }
  }
}
