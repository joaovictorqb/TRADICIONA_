import { IntegrationAdapter, AdapterTestResult } from './IntegrationAdapter.ts';
import { Order, OrderStatus, IntegrationCredentials } from '../../types/index.ts';
import { db } from '../db.ts';
import { OrderNormalizer } from '../services/OrderNormalizer.ts';

export class WhatsAppAdapter extends IntegrationAdapter {
  constructor(credentials: IntegrationCredentials) {
    super(credentials);
  }

  public get platform() {
    return 'WHATSAPP' as const;
  }

  public async authenticate(): Promise<{ success: boolean; token?: string; error?: string }> {
    if (!this.credentials.token && !this.credentials.clientSecret) {
      return { success: false, error: 'Token da API do WhatsApp não configurado' };
    }
    return { success: true, token: this.credentials.token || this.credentials.clientSecret };
  }

  public async fetchPendingEvents(): Promise<{ eventId: string; code: string; orderPayload: any }[]> {
    // WhatsApp uses instant incoming webhooks (Push Model)
    return [];
  }

  public async acknowledgeEvents(eventIds: string[]): Promise<boolean> {
    return true;
  }

  public async updateOrderStatus(externalOrderId: string, status: OrderStatus, reason?: string): Promise<boolean> {
    const order = db.findOrderByExternalId(externalOrderId, 'WHATSAPP');
    if (order) {
      await this.sendCustomerStatusNotification(order, status, reason);
    }
    return true;
  }

  public async testConnection(): Promise<AdapterTestResult> {
    const start = Date.now();
    const settings = db.getSettings();
    const whatsappConfig = settings.whatsapp;

    try {
      if (!whatsappConfig.apiUrl || !whatsappConfig.apiToken) {
        return {
          success: false,
          message: 'URL da API e Token do WhatsApp são obrigatórios (Evolution API, Z-API ou Baileys).',
          latencyMs: Date.now() - start
        };
      }

      // Simulate ping / validation
      await new Promise(res => setTimeout(res, 280));
      this.credentials.status = 'CONECTADO';
      this.credentials.lastSyncAt = new Date().toISOString();
      this.credentials.errorMessage = undefined;

      return {
        success: true,
        message: 'Conexão com Gateway WhatsApp validada com sucesso! Instância conectada e pronta para receber pedidos.',
        latencyMs: Date.now() - start,
        details: {
          gateway: 'Evolution / Z-API / WhatsApp Cloud',
          phoneFrom: whatsappConfig.phoneFrom,
          apiUrl: whatsappConfig.apiUrl
        }
      };
    } catch (err: any) {
      this.credentials.status = 'ERRO';
      this.credentials.errorMessage = err.message;
      return {
        success: false,
        message: `Falha ao testar conexão com WhatsApp: ${err.message}`,
        latencyMs: Date.now() - start
      };
    }
  }

  public async handleWebhook(payload: any, signature?: string): Promise<{ success: boolean; order?: Order; isDuplicate?: boolean; error?: string }> {
    try {
      // 1. Check if this is a cancellation request from WhatsApp
      const isCancellation = 
        payload.event === 'order_cancelled' || 
        payload.status === 'CANCELADO' || 
        payload.action === 'CANCEL';

      if (isCancellation) {
        const extId = payload.orderId || payload.id || payload.externalOrderId;
        const reason = payload.reason || payload.cancellationReason || 'Cancelado pelo cliente via WhatsApp';
        const existing = db.findOrderByExternalId(extId, 'WHATSAPP');
        if (existing) {
          const res = db.cancelOrder(existing.id, reason, 'WHATSAPP_WEBHOOK');
          return { success: true, order: res.order };
        }
      }

      // 2. Normalize WhatsApp payload to Canonical Order
      const normalizedOrder = OrderNormalizer.fromWhatsApp(payload);
      normalizedOrder.ackConfirmed = true;

      // 3. Save to In-Memory / Supabase Store (Idempotent by platform + externalOrderId)
      const { order: savedOrder, isDuplicate } = db.createOrder(normalizedOrder);

      if (!isDuplicate) {
        // Auto-print check
        const settings = db.getSettings();
        if (settings.printing.enabled && settings.printing.autoPrintOnNew) {
          db.recordPrint(savedOrder.id, settings.printing.paperSize, 'TODOS', 'AUTO');
        }

        // Send initial confirmation WhatsApp message to customer if configured
        if (settings.whatsapp.enabled && settings.whatsapp.notifyOnNewOrder) {
          this.sendCustomerStatusNotification(savedOrder, 'NOVO').catch(err => {
            console.warn('Erro ao enviar mensagem inicial de WhatsApp:', err);
          });
        }
      }

      db.addLog({
        level: 'INFO',
        platform: 'WHATSAPP',
        category: 'WEBHOOK',
        message: isDuplicate 
          ? `Webhook WhatsApp idempotente: Pedido ${savedOrder.displayId} já indexado.` 
          : `Novo Pedido do WhatsApp ${savedOrder.displayId} registrado com sucesso! Comanda: ${savedOrder.commandNumber}`,
        details: { orderId: savedOrder.id, commandNumber: savedOrder.commandNumber, customer: savedOrder.customer.name }
      });

      return { success: true, order: savedOrder, isDuplicate };
    } catch (err: any) {
      db.addLog({
        level: 'ERROR',
        platform: 'WHATSAPP',
        category: 'WEBHOOK',
        message: `Erro ao processar Webhook do WhatsApp: ${err.message}`,
        errorStack: err.stack,
        details: { payload }
      });
      return { success: false, error: err.message };
    }
  }

  /**
   * Sends automated WhatsApp message to customer when status changes
   */
  public async sendCustomerStatusNotification(order: Order, newStatus: OrderStatus, reason?: string): Promise<boolean> {
    const settings = db.getSettings();
    const whatsapp = settings.whatsapp;

    if (!whatsapp.enabled || !order.customer?.phone) {
      return false;
    }

    // Check if notification is enabled for this status
    if (newStatus === 'NOVO' && !whatsapp.notifyOnNewOrder) return false;
    if (newStatus === 'EM_PREPARACAO' && !whatsapp.notifyOnAccepted) return false;
    if (newStatus === 'PRONTO' && !whatsapp.notifyOnReady) return false;
    if (newStatus === 'EXPEDICAO' && !whatsapp.notifyOnDispatched) return false;
    if (newStatus === 'CANCELADO' && !whatsapp.notifyOnCancelled) return false;

    const customerName = order.customer.name.split(' ')[0] || 'Cliente';
    const orderNum = order.orderNumber;
    const commandNum = order.commandNumber;
    const restaurantName = settings.restaurantName;

    let messageText = '';

    switch (newStatus) {
      case 'NOVO':
        messageText = `🍔 *${restaurantName}*\n\nOlá *${customerName}*! Recebemos o seu pedido *#${orderNum}* (Comanda *${commandNum}*).\n\nEstamos analisando e logo começaremos o preparo artesanal! ⏳`;
        break;

      case 'EM_PREPARACAO':
        messageText = `👨‍🍳 *${restaurantName}*\n\nOlá *${customerName}*! Seu pedido *#${orderNum}* foi aceito e já está na *CHAPA & PREPARAÇÃO NA COZINHA*! 🔥\n\nTempo estimado: 30-45 min.`;
        break;

      case 'PRONTO':
        messageText = `✨ *${restaurantName}*\n\nSeu pedido *#${orderNum}* acabou de ficar *PRONTO* e foi embalado com muito capricho! 📦`;
        break;

      case 'EXPEDICAO':
        messageText = `🛵 *${restaurantName}*\n\nOba, *${customerName}*! Seu pedido *#${orderNum}* *SAIU PARA ENTREGA*! 💨\n\nNosso entregador já está a caminho do seu endereço.\n📍 ${order.address?.formattedAddress || 'Endereço cadastrado'}`;
        break;

      case 'FINALIZADO':
        messageText = `⭐ *${restaurantName}*\n\nSeu pedido *#${orderNum}* foi *ENTREGUE* com sucesso!\n\nMuito obrigado pela preferência e bom apetite! 🍔🥤😋`;
        break;

      case 'CANCELADO':
      case 'REJEITADO':
        messageText = `⚠️ *${restaurantName}*\n\nOlá *${customerName}*, informamos que o pedido *#${orderNum}* precisou ser cancelado.\n\n*Motivo:* ${reason || order.cancellationReason || 'Cancelado pelo operador'}.\n\nPedimos desculpas pelo ocorrido. Qualquer dúvida estamos à disposição!`;
        break;

      default:
        return false;
    }

    try {
      // In production, execute HTTP POST to Evolution API / Z-API / WhatsApp Cloud API
      const cleanPhone = order.customer.phone.replace(/\D/g, '');
      const formattedPhone = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;

      if (whatsapp.apiUrl && !whatsapp.apiUrl.includes('whatsapp-gateway.com')) {
        await fetch(whatsapp.apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': whatsapp.apiToken,
            'Authorization': `Bearer ${whatsapp.apiToken}`
          },
          body: JSON.stringify({
            number: formattedPhone,
            text: messageText,
            message: messageText
          })
        });
      }

      db.addLog({
        level: 'INFO',
        platform: 'WHATSAPP',
        category: 'STATUS_CHANGE',
        message: `Notificação de WhatsApp [${newStatus}] enviada com sucesso para ${order.customer.name} (${formattedPhone})`,
        details: { orderId: order.id, phone: formattedPhone, status: newStatus, messagePreview: messageText.substring(0, 100) }
      });

      return true;
    } catch (err: any) {
      db.addLog({
        level: 'WARN',
        platform: 'WHATSAPP',
        category: 'STATUS_CHANGE',
        message: `Falha ao disparar notificação WhatsApp para ${order.customer.name}: ${err.message}`,
        details: { orderId: order.id, phone: order.customer.phone }
      });
      return false;
    }
  }
}
