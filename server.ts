import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './src/server/db.ts';
import { integrationManager } from './src/server/adapters/IntegrationManager.ts';
import { eventStream } from './src/server/services/EventStream.ts';
import { OrderPlatform, OrderStatus, Order } from './src/types/index.ts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---

  // Health check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'Central de Pedidos Delivery API',
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
  });

  // Server-Sent Events (Real-time live updates)
  app.get('/api/events', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const clientId = `client-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    eventStream.addClient(clientId, res);

    req.on('close', () => {
      eventStream.removeClient(clientId);
    });
  });

  // GET /api/orders
  app.get('/api/orders', (req: Request, res: Response) => {
    const orders = db.getOrders();
    res.json(orders);
  });

  // GET /api/orders/:id
  app.get('/api/orders/:id', (req: Request, res: Response) => {
    const order = db.getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    res.json(order);
  });

  // PATCH /api/orders/:id/status
  app.patch('/api/orders/:id/status', async (req: Request, res: Response) => {
    const { status, actor, note } = req.body as { status: OrderStatus; actor?: string; note?: string };
    if (!status) {
      return res.status(400).json({ error: 'Status é obrigatório' });
    }

    const result = db.updateOrderStatus(req.params.id, status, actor || 'OPERADOR', note);
    if (!result.success || !result.order) {
      return res.status(400).json({ error: result.error });
    }

    // Notify marketplace & WhatsApp customer asynchronously
    integrationManager.notifyStatusChangeToMarketplace(result.order, status, note).catch(err => {
      console.error('Error notifying marketplace or WhatsApp:', err);
    });

    // Auto-print check on status progression
    const settings = db.getSettings();
    if (settings.printing.enabled) {
      if (status === 'EM_PREPARACAO' && settings.printing.autoPrintOnAccept) {
        db.recordPrint(result.order.id, settings.printing.paperSize, 'COZINHA', 'AUTO');
      } else if (status === 'PRONTO' && settings.printing.autoPrintOnKitchen) {
        db.recordPrint(result.order.id, settings.printing.paperSize, 'EXPEDICAO', 'AUTO');
      }
    }

    // Broadcast update to all connected frontends
    eventStream.broadcast('ORDER_UPDATED', result.order);

    res.json({ success: true, order: result.order });
  });

  // POST /api/orders/:id/cancel
  app.post('/api/orders/:id/cancel', async (req: Request, res: Response) => {
    const { reason = 'Cancelado pelo operador', actor = 'OPERADOR' } = req.body as { reason?: string; actor?: string };
    const result = db.cancelOrder(req.params.id, reason, actor);
    if (!result.success || !result.order) {
      return res.status(400).json({ error: result.error || 'Falha ao cancelar pedido' });
    }

    // Notify marketplace adapter asynchronously
    integrationManager.notifyStatusChangeToMarketplace(result.order, 'CANCELADO', reason).catch(err => {
      console.error('Error notifying cancellation to marketplace:', err);
    });

    eventStream.broadcast('ORDER_CANCELLED', result.order);
    res.json({ success: true, order: result.order });
  });

  // POST /api/orders/:id/print
  app.post('/api/orders/:id/print', (req: Request, res: Response) => {
    const { paperWidth, targetSection, triggeredBy, simulateFailure } = req.body as {
      paperWidth?: '58mm' | '80mm';
      targetSection?: 'TODOS' | 'COZINHA' | 'EXPEDICAO' | 'CLIENTE';
      triggeredBy?: 'AUTO' | 'MANUAL';
      simulateFailure?: boolean;
    };

    const settings = db.getSettings();
    const width = paperWidth || settings.printing.paperSize || '80mm';
    const section = targetSection || 'TODOS';
    const status = simulateFailure ? 'FAILED' : 'SUCCESS';

    const order = db.recordPrint(req.params.id, width, section, triggeredBy || 'MANUAL', status);
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado para impressão' });
    }

    eventStream.broadcast('ORDER_UPDATED', order);
    res.json({ success: status === 'SUCCESS', order, printStatus: status });
  });

  // POST /api/stress-test (Auditoria de Concorrência e Estresse - 20+ pedidos simultâneos)
  app.post('/api/stress-test', async (req: Request, res: Response) => {
    const count = Math.min(50, Math.max(1, Number(req.body?.count) || 20));
    const createdOrders = db.generateStressTestOrders(count);

    // Broadcast in parallel to stress test frontend event pipeline
    createdOrders.forEach(order => {
      eventStream.broadcast('NEW_ORDER', order);
    });

    res.json({
      success: true,
      message: `${createdOrders.length} pedidos de teste de estresse gerados e indexados simultaneamente com sucesso.`,
      count: createdOrders.length,
      orders: createdOrders
    });
  });

  // POST /api/sync-now (Manual immediate fallback sync)
  app.post('/api/sync-now', async (req: Request, res: Response) => {
    try {
      const settings = db.getSettings();
      let newEventsCount = 0;
      for (const platform of ['IFOOD', '99FOOD', 'AIQFOME', 'WHATSAPP'] as OrderPlatform[]) {
        const adapter = integrationManager.getAdapter(platform);
        if (adapter && settings.integrations[platform]?.enabled) {
          const events = await adapter.fetchPendingEvents();
          for (const ev of events) {
            const res = await adapter.handleWebhook(ev.orderPayload);
            if (res.success && res.order) {
              newEventsCount++;
              eventStream.broadcast('NEW_ORDER', res.order);
            }
          }
          if (events.length > 0) {
            await adapter.acknowledgeEvents(events.map(e => e.eventId));
          }
        }
      }
      res.json({ success: true, syncedEvents: newEventsCount, timestamp: new Date().toISOString() });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // GET /api/settings
  app.get('/api/settings', (req: Request, res: Response) => {
    res.json(db.getSettings());
  });

  // PUT /api/settings
  app.put('/api/settings', (req: Request, res: Response) => {
    const updated = db.updateSettings(req.body);
    integrationManager.reloadCredentials();
    eventStream.broadcast('SETTINGS_UPDATED', updated);
    res.json({ success: true, settings: updated });
  });

  // POST /api/integrations/:platform/test
  app.post('/api/integrations/:platform/test', async (req: Request, res: Response) => {
    const platform = req.params.platform.toUpperCase() as OrderPlatform;
    const result = await integrationManager.testConnection(platform);
    res.json(result);
  });

  // POST /api/webhooks/whatsapp (Dedicated official webhook for WhatsApp Gateways: Evolution API, Z-API, Baileys)
  app.post('/api/webhooks/whatsapp', async (req: Request, res: Response) => {
    const signature = req.headers['x-hub-signature-256'] as string | undefined;
    res.status(200).json({ status: 'ACK_RECEIVED', platform: 'WHATSAPP', timestamp: new Date().toISOString() });

    try {
      await integrationManager.handleIncomingWebhook('WHATSAPP', req.body, signature);
    } catch (err: any) {
      db.addLog({
        level: 'ERROR',
        platform: 'WHATSAPP',
        category: 'WEBHOOK',
        message: `Erro no webhook WhatsApp: ${err.message}`,
        errorStack: err.stack
      });
    }
  });

  // POST /api/webhooks/:platform (Receives incoming webhooks from iFood, 99Food, Aiqfome, WhatsApp)
  app.post('/api/webhooks/:platform', async (req: Request, res: Response) => {
    const platform = req.params.platform.toUpperCase() as OrderPlatform;
    const signature = req.headers['x-hub-signature-256'] as string | undefined;

    // Immediate ACK confirmation to avoid timeouts on marketplace servers
    res.status(200).json({ status: 'ACK_RECEIVED', platform, timestamp: new Date().toISOString() });

    // Process order in background
    try {
      await integrationManager.handleIncomingWebhook(platform, req.body, signature);
    } catch (err: any) {
      db.addLog({
        level: 'ERROR',
        platform,
        category: 'WEBHOOK',
        message: `Erro no processador de webhook assíncrono: ${err.message}`,
        errorStack: err.stack
      });
    }
  });

  // POST /api/simulate-order (Allows operator to simulate realistic orders from any platform)
  app.post('/api/simulate-order', async (req: Request, res: Response) => {
    const { platform = 'IFOOD', itemType = 'BURGER' } = req.body as { platform?: OrderPlatform; itemType?: string };

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const sampleNames = ['Gabriel Lima', 'Camila Rocha', 'Thiago Meireles', 'Larissa Duarte', 'Fernando Gomes', 'Juliana Paes', 'Mariana Alencar', 'Rodrigo Santana'];
    const randomCustomer = sampleNames[Math.floor(Math.random() * sampleNames.length)];

    let mockPayload: any;

    if (platform === 'WHATSAPP') {
      mockPayload = {
        orderId: `wapp-mock-${Date.now()}`,
        orderNumber: String(randomNum),
        customerName: randomCustomer,
        phone: `(11) 9${Math.floor(80000000 + Math.random() * 19999999)}`,
        deliveryFee: 5.00,
        paymentMethod: 'PIX',
        paymentLabel: 'PIX (Chave WhatsApp)',
        paidOnline: true,
        address: {
          street: 'Alameda Santos',
          number: '1200',
          complement: 'Apto 45',
          neighborhood: 'Cerqueira César',
          city: 'São Paulo',
          state: 'SP',
          postalCode: '01418-100',
          formattedAddress: 'Alameda Santos, 1200 (Apto 45) - Cerqueira César, São Paulo - SP'
        },
        items: [
          {
            name: itemType === 'PIZZA' ? 'Pizza Quatro Queijos Tradicional' : 'Burger Artesanal Angus Bacon',
            quantity: 1,
            unitPrice: itemType === 'PIZZA' ? 59.90 : 38.00,
            options: [
              { name: itemType === 'PIZZA' ? 'Borda Vulcão Catupiry' : 'Cheddar Cremoso Extra', price: itemType === 'PIZZA' ? 12.00 : 4.50, quantity: 1 }
            ],
            notes: 'Por favor mandar guardanapos e sachês.'
          },
          {
            name: 'Refrigerante Guaraná Antarctica 2L',
            quantity: 1,
            unitPrice: 12.00
          }
        ],
        notes: 'Pedido realizado pelo Catálogo do WhatsApp Business'
      };
    } else if (platform === 'IFOOD') {
      mockPayload = {
        id: `ifood-mock-${Date.now()}`,
        displayId: String(randomNum),
        createdAt: new Date().toISOString(),
        customer: {
          name: randomCustomer,
          phone: `(11) 9${Math.floor(10000000 + Math.random() * 90000000)}`,
          documentNumber: '123.456.789-00'
        },
        items: [
          {
            id: 'it-1',
            name: itemType === 'PIZZA' ? 'Pizza Marguerita Especial' : 'Burger Monster Duplo Bacon',
            quantity: 1,
            unitPrice: itemType === 'PIZZA' ? 62.00 : 39.90,
            options: [
              { name: itemType === 'PIZZA' ? 'Borda Catupiry' : 'Bacon Extra', price: itemType === 'PIZZA' ? 10.00 : 5.00, quantity: 1 }
            ],
            observations: 'Por favor, caprichar no molho.'
          },
          {
            id: 'it-2',
            name: 'Refrigerante Coca-Cola 350ml',
            quantity: 1,
            unitPrice: 7.00
          }
        ],
        payments: {
          methods: [
            { method: 'PIX', name: 'PIX (iFood Pay)', type: 'PREPAID', value: itemType === 'PIZZA' ? 85.00 : 57.90 }
          ]
        },
        delivery: {
          deliveredBy: 'IFOOD',
          deliveryFee: 6.00,
          deliveryAddress: {
            streetName: 'Avenida Paulista',
            streetNumber: '1000',
            complement: 'Apto 81',
            neighborhood: 'Bela Vista',
            city: 'São Paulo',
            state: 'SP',
            postalCode: '01310-100'
          }
        }
      };
    } else if (platform === '99FOOD') {
      mockPayload = {
        order_id: `99food-mock-${Date.now()}`,
        order_sn: String(randomNum),
        receiver_name: randomCustomer,
        receiver_phone: '(11) 98877-6655',
        receiver_address: 'Rua Augusta, 500 - Consolação, São Paulo - SP',
        address_number: '500',
        district: 'Consolação',
        shipping_fee: 700, // in cents
        pay_type: 'ONLINE',
        item_list: [
          {
            food_name: 'Combo Smash Triplo Especial + Batata',
            count: 1,
            price: 4500, // cents
            remark: 'Sem picles',
            sub_items: [{ name: 'Molho Barbecue', price: 300, count: 1 }]
          }
        ]
      };
    } else {
      mockPayload = {
        id_pedido: `aiq-mock-${Date.now()}`,
        numero: String(randomNum),
        nome_cliente: randomCustomer,
        telefone: '(11) 97711-4433',
        taxa_entrega: 5.50,
        forma_pagamento: 'PIX Online',
        pago_online: true,
        endereco: {
          rua: 'Rua da Consolação',
          numero: '2200',
          bairro: 'Cerqueira César'
        },
        itens: [
          {
            nome: 'Açaí 700ml Tropical',
            quantidade: 1,
            valor_unitario: 32.00,
            adicionais: [
              { nome: 'Banana + Morango + Granola', valor: 4.00 }
            ]
          }
        ]
      };
    }

    const result = await integrationManager.handleIncomingWebhook(platform, mockPayload);
    res.json({ success: true, order: result.order });
  });

  // GET /api/logs
  app.get('/api/logs', (req: Request, res: Response) => {
    const limit = Number(req.query.limit) || 100;
    res.json(db.getLogs(limit));
  });

  // --- Vite / Static Handling ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(` CENTRAL DE PEDIDOS DELIVERY - SERVER ON PORT ${PORT}`);
    console.log(`====================================================`);
  });
}

startServer();
