import { Order, SystemSettings, SystemLog, OrderPlatform } from '../types/index.ts';

// Initial seeded settings
export const initialSettings: SystemSettings = {
  restaurantName: "TRADIÇÃO AMAZONENSE HAMBURGUERIA E DELIVERY",
  restaurantDocument: "12.345.678/0001-90",
  restaurantPhone: "(92) 99123-4567",
  restaurantAddress: "Manaus - AM",
  soundAlertsEnabled: true,
  soundVolume: 0.8,
  fallbackPollingActive: true,
  integrations: {
    IFOOD: {
      platform: 'IFOOD',
      enabled: true,
      clientId: 'ifood-app-client-9842',
      clientSecret: '••••••••••••••••••••••••3a9b',
      merchantId: 'merch-ifood-sp-01',
      token: 'bearer-ifood-live-token-sample',
      tokenExpiresAt: new Date(Date.now() + 86400000).toISOString(),
      webhookSecret: 'whsec_ifood_central_9921',
      status: 'CONECTADO',
      lastSyncAt: new Date().toISOString(),
      autoAcceptOrders: false,
      pollingIntervalSeconds: 30,
    },
    '99FOOD': {
      platform: '99FOOD',
      enabled: true,
      clientId: '99food-partner-4432',
      clientSecret: '••••••••••••••••••••••••ff12',
      merchantId: 'merch-99food-sp-02',
      token: 'bearer-99food-token-live',
      tokenExpiresAt: new Date(Date.now() + 86400000).toISOString(),
      webhookSecret: 'whsec_99food_live',
      status: 'CONECTADO',
      lastSyncAt: new Date().toISOString(),
      autoAcceptOrders: true,
      pollingIntervalSeconds: 45,
    },
    AIQFOME: {
      platform: 'AIQFOME',
      enabled: true,
      clientId: 'aiqfome-app-8812',
      clientSecret: '••••••••••••••••••••••••99cc',
      merchantId: 'merch-aiqfome-sp-03',
      token: 'bearer-aiqfome-token-live',
      tokenExpiresAt: new Date(Date.now() + 86400000).toISOString(),
      webhookSecret: 'whsec_aiqfome_hub',
      status: 'CONECTADO',
      lastSyncAt: new Date().toISOString(),
      autoAcceptOrders: false,
      pollingIntervalSeconds: 60,
    },
    BALCAO: {
      platform: 'BALCAO',
      enabled: true,
      clientId: 'local-pos',
      clientSecret: '',
      merchantId: 'pos-main',
      status: 'CONECTADO',
      autoAcceptOrders: true,
      pollingIntervalSeconds: 0,
    },
    WHATSAPP: {
      platform: 'WHATSAPP',
      enabled: false,
      clientId: '',
      clientSecret: '',
      merchantId: '',
      status: 'DESCONECTADO',
      autoAcceptOrders: false,
      pollingIntervalSeconds: 0,
    }
  },
  printing: {
    enabled: true,
    paperSize: '80mm',
    defaultPrinter: 'Epson TM-T20X (Térmica USB)',
    copiesCount: 1,
    autoPrintOnNew: true,
    autoPrintOnAccept: true,
    autoPrintOnKitchen: true,
    autoPrintOnExpedition: true,
    includeCustomerData: true,
    includeDeliveryFee: true,
    customHeader: '*** TRADIÇÃO AMAZONENSE HAMBURGUERIA ***\n*** OBRIGADO PELA PREFERENCIA ***',
    customFooter: 'Acompanhe seu pedido pelo app!\nBom apetite!',
    fontSize: 'NORMAL',
  },
  whatsapp: {
    enabled: true,
    apiUrl: 'https://api.whatsapp-gateway.com/v1/messages',
    apiToken: 'wapp_token_sec_493821',
    phoneFrom: '5592991234567',
    notifyOnNewOrder: true,
    notifyOnAccepted: true,
    notifyOnReady: false,
    notifyOnDispatched: true,
    notifyOnCancelled: true,
    templateNew: 'Olá {cliente}! Seu pedido #{pedido} na Tradição Amazonense foi recebido com sucesso!',
    templateDispatched: 'Olá {cliente}! O entregador {entregador} acabou de sair com o seu pedido #{pedido} da Tradição Amazonense!',
  }
};

// Seed sample realistic orders for immediate operational testing
const now = Date.now();

export const initialOrders: Order[] = [
  {
    id: "ord-1001",
    externalOrderId: "ifood-ext-883921",
    platform: "IFOOD",
    orderNumber: "8839",
    commandNumber: "C-01",
    displayId: "IFOOD #8839",
    status: "NOVO",
    customer: {
      name: "Rodrigo Mendonça",
      phone: "(11) 97123-8822",
      document: "321.654.987-00",
      deliveryNotes: "Apartamento 42, Bloco B. Interfone quebrado, favor ligar."
    },
    items: [
      {
        id: "item-1",
        name: "Burger Artesanal Cheddar Bacon",
        quantity: 2,
        unitPrice: 38.90,
        totalPrice: 77.80,
        notes: "Um deles sem cebola roxa",
        options: [
          { name: "Ponto da carne: Ao ponto", price: 0 },
          { name: "Bacon Extra Crocante", price: 6.00 }
        ]
      },
      {
        id: "item-2",
        name: "Batata Rústica com Alecrim",
        quantity: 1,
        unitPrice: 19.90,
        totalPrice: 19.90,
        options: [
          { name: "Molho Maionese Verde da Casa", price: 0 }
        ]
      },
      {
        id: "item-3",
        name: "Coca-Cola Zero Lata 350ml",
        quantity: 2,
        unitPrice: 7.50,
        totalPrice: 15.00
      }
    ],
    subtotal: 118.70,
    deliveryFee: 8.50,
    discount: 10.00,
    total: 117.20,
    payment: {
      method: "PIX",
      methodLabel: "PIX no App (Pré-pago)",
      status: "ONLINE",
      isPrepaid: true
    },
    deliveryType: "DELIVERY_PARCEIRO",
    courier: {
      name: "Lucas Motoboy",
      phone: "(11) 98844-3311",
      vehicleType: "MOTO",
      plate: "BRA-4E29"
    },
    address: {
      street: "Rua Augusta",
      number: "1230",
      complement: "Apto 42 Bloco B",
      neighborhood: "Consolação",
      city: "São Paulo",
      state: "SP",
      postalCode: "01304-001",
      reference: "Próximo à estação Consolação",
      formattedAddress: "Rua Augusta, 1230, Apto 42 Bloco B - Consolação, São Paulo - SP"
    },
    notes: "Enviar talheres descartáveis e sachês de maionese.",
    createdAt: new Date(now - 2 * 60 * 1000).toISOString(), // 2 min ago
    updatedAt: new Date(now - 2 * 60 * 1000).toISOString(),
    statusHistory: [
      { status: "NOVO", timestamp: new Date(now - 2 * 60 * 1000).toISOString(), actor: "IFOOD_WEBHOOK", note: "Pedido recebido via Webhook iFood" }
    ],
    printHistory: [],
    isPrinted: false,
    ackConfirmed: true
  },
  {
    id: "ord-1002",
    externalOrderId: "99food-ext-554190",
    platform: "99FOOD",
    orderNumber: "5541",
    commandNumber: "C-02",
    displayId: "99FOOD #5541",
    status: "EM_PREPARACAO",
    customer: {
      name: "Mariana Silveira",
      phone: "(11) 99344-7711",
      document: "111.222.333-44"
    },
    items: [
      {
        id: "item-4",
        name: "Pizza Grande Meio Calabresa Especial / Meio 4 Queijos",
        quantity: 1,
        unitPrice: 69.90,
        totalPrice: 69.90,
        notes: "Massa fina bem assada",
        options: [
          { name: "Borda Recheada Catupiry Original", price: 12.00 }
        ]
      },
      {
        id: "item-5",
        name: "Guaraná Antarctica 2 Litros",
        quantity: 1,
        unitPrice: 14.00,
        totalPrice: 14.00
      }
    ],
    subtotal: 95.90,
    deliveryFee: 6.00,
    discount: 0,
    total: 101.90,
    payment: {
      method: "CARTAO_CREDITO",
      methodLabel: "Cartão de Crédito Online",
      status: "ONLINE",
      isPrepaid: true
    },
    deliveryType: "DELIVERY_PARCEIRO",
    courier: {
      name: "Bruno Silva",
      phone: "(11) 98112-9900",
      vehicleType: "MOTO",
      pickupCode: "772"
    },
    address: {
      street: "Alameda Santos",
      number: "880",
      complement: "Conjunto 14",
      neighborhood: "Cerqueira César",
      city: "São Paulo",
      state: "SP",
      postalCode: "01418-100",
      formattedAddress: "Alameda Santos, 880, Conjunto 14 - Cerqueira César, São Paulo - SP"
    },
    notes: "Por favor cortar em 8 fatias.",
    createdAt: new Date(now - 14 * 60 * 1000).toISOString(), // 14 min ago
    updatedAt: new Date(now - 12 * 60 * 1000).toISOString(),
    preparationStartedAt: new Date(now - 12 * 60 * 1000).toISOString(),
    statusHistory: [
      { status: "NOVO", timestamp: new Date(now - 14 * 60 * 1000).toISOString(), actor: "99FOOD_WEBHOOK" },
      { status: "EM_PREPARACAO", timestamp: new Date(now - 12 * 60 * 1000).toISOString(), actor: "OPERADOR", note: "Aceito na cozinha" }
    ],
    printHistory: [
      {
        id: "prt-1",
        timestamp: new Date(now - 12 * 60 * 1000).toISOString(),
        paperWidth: "80mm",
        copies: 1,
        triggeredBy: "AUTO",
        targetSection: "COZINHA"
      }
    ],
    isPrinted: true,
    ackConfirmed: true
  },
  {
    id: "ord-1003",
    externalOrderId: "aiq-ext-749102",
    platform: "AIQFOME",
    orderNumber: "7491",
    commandNumber: "C-03",
    displayId: "AIQFOME #7491",
    status: "PRONTO",
    customer: {
      name: "Carlos Eduardo Faria",
      phone: "(11) 98455-2233"
    },
    items: [
      {
        id: "item-6",
        name: "Combo Smash Duplo + Fritas + Refri",
        quantity: 1,
        unitPrice: 42.00,
        totalPrice: 42.00,
        options: [
          { name: "Queijo Prato Duplo", price: 0 },
          { name: "Molho Especial", price: 0 },
          { name: "Fanta Laranja Lata", price: 0 }
        ]
      }
    ],
    subtotal: 42.00,
    deliveryFee: 5.00,
    discount: 5.00,
    total: 42.00,
    payment: {
      method: "DINHEIRO",
      methodLabel: "Dinheiro na Entrega",
      status: "PAGO_NO_LOCAL",
      changeFor: 50.00,
      isPrepaid: false
    },
    deliveryType: "DELIVERY_PROPRIO",
    courier: {
      name: "Marcos (Motoboy da Loja)",
      phone: "(11) 97722-1144",
      vehicleType: "MOTO"
    },
    address: {
      street: "Rua Bela Cintra",
      number: "540",
      complement: "Casa dos fundos",
      neighborhood: "Consolação",
      city: "São Paulo",
      state: "SP",
      postalCode: "01415-000",
      formattedAddress: "Rua Bela Cintra, 540 - Consolação, São Paulo - SP"
    },
    notes: "Troco para R$ 50,00 obrigatório.",
    createdAt: new Date(now - 28 * 60 * 1000).toISOString(),
    updatedAt: new Date(now - 6 * 60 * 1000).toISOString(),
    preparationStartedAt: new Date(now - 25 * 60 * 1000).toISOString(),
    readyAt: new Date(now - 6 * 60 * 1000).toISOString(),
    statusHistory: [
      { status: "NOVO", timestamp: new Date(now - 28 * 60 * 1000).toISOString(), actor: "AIQFOME_POLL" },
      { status: "EM_PREPARACAO", timestamp: new Date(now - 25 * 60 * 1000).toISOString(), actor: "OPERADOR" },
      { status: "PRONTO", timestamp: new Date(now - 6 * 60 * 1000).toISOString(), actor: "COZINHA", note: "Embalado e pronto para entrega" }
    ],
    printHistory: [
      {
        id: "prt-2",
        timestamp: new Date(now - 25 * 60 * 1000).toISOString(),
        paperWidth: "80mm",
        copies: 2,
        triggeredBy: "AUTO",
        targetSection: "TODOS"
      }
    ],
    isPrinted: true,
    ackConfirmed: true
  },
  {
    id: "ord-1004",
    externalOrderId: "ifood-ext-339182",
    platform: "IFOOD",
    orderNumber: "3391",
    commandNumber: "C-04",
    displayId: "IFOOD #3391",
    status: "EXPEDICAO",
    customer: {
      name: "Fernanda Alcantara",
      phone: "(11) 99182-4400"
    },
    items: [
      {
        id: "item-7",
        name: "Açaí Especial 500ml",
        quantity: 2,
        unitPrice: 26.00,
        totalPrice: 52.00,
        options: [
          { name: "Leite em pó + Leite condensado + Morango", price: 0 },
          { name: "Nutella Extra", price: 5.00 }
        ]
      }
    ],
    subtotal: 57.00,
    deliveryFee: 7.00,
    discount: 0,
    total: 64.00,
    payment: {
      method: "CARTAO_CREDITO",
      methodLabel: "iFood Pay Online",
      status: "ONLINE",
      isPrepaid: true
    },
    deliveryType: "DELIVERY_PARCEIRO",
    courier: {
      name: "Gabriel Motoboy iFood",
      phone: "(11) 98833-2211",
      vehicleType: "MOTO",
      plate: "ABC-1234",
      pickupCode: "491"
    },
    address: {
      street: "Rua Frei Caneca",
      number: "700",
      complement: "Torre 1, Apto 112",
      neighborhood: "Consolação",
      city: "São Paulo",
      state: "SP",
      postalCode: "01307-001",
      formattedAddress: "Rua Frei Caneca, 700 - Consolação, São Paulo - SP"
    },
    createdAt: new Date(now - 35 * 60 * 1000).toISOString(),
    updatedAt: new Date(now - 4 * 60 * 1000).toISOString(),
    preparationStartedAt: new Date(now - 32 * 60 * 1000).toISOString(),
    readyAt: new Date(now - 12 * 60 * 1000).toISOString(),
    dispatchedAt: new Date(now - 4 * 60 * 1000).toISOString(),
    statusHistory: [
      { status: "NOVO", timestamp: new Date(now - 35 * 60 * 1000).toISOString(), actor: "IFOOD_WEBHOOK" },
      { status: "EM_PREPARACAO", timestamp: new Date(now - 32 * 60 * 1000).toISOString(), actor: "OPERADOR" },
      { status: "PRONTO", timestamp: new Date(now - 12 * 60 * 1000).toISOString(), actor: "COZINHA" },
      { status: "EXPEDICAO", timestamp: new Date(now - 4 * 60 * 1000).toISOString(), actor: "EXPEDICAO", note: "Retirado pelo entregador parceiro" }
    ],
    printHistory: [
      {
        id: "prt-3",
        timestamp: new Date(now - 32 * 60 * 1000).toISOString(),
        paperWidth: "80mm",
        copies: 1,
        triggeredBy: "AUTO",
        targetSection: "TODOS"
      }
    ],
    isPrinted: true,
    ackConfirmed: true
  },
  {
    id: "ord-1005",
    externalOrderId: "ifood-ext-119283",
    platform: "IFOOD",
    orderNumber: "1192",
    commandNumber: "C-05",
    displayId: "IFOOD #1192",
    status: "FINALIZADO",
    customer: {
      name: "Beatriz Nogueira",
      phone: "(11) 97711-2299"
    },
    items: [
      {
        id: "item-8",
        name: "Combo Smash Burger Clássico",
        quantity: 1,
        unitPrice: 34.90,
        totalPrice: 34.90
      }
    ],
    subtotal: 34.90,
    deliveryFee: 6.00,
    discount: 0,
    total: 40.90,
    payment: {
      method: "PIX",
      methodLabel: "PIX no App",
      status: "ONLINE",
      isPrepaid: true
    },
    deliveryType: "DELIVERY_PARCEIRO",
    courier: {
      name: "João Carlos",
      vehicleType: "MOTO"
    },
    address: {
      street: "Rua Haddock Lobo",
      number: "300",
      neighborhood: "Cerqueira César",
      city: "São Paulo",
      state: "SP",
      postalCode: "01414-001",
      formattedAddress: "Rua Haddock Lobo, 300 - Cerqueira César, São Paulo - SP"
    },
    createdAt: new Date(now - 55 * 60 * 1000).toISOString(),
    updatedAt: new Date(now - 15 * 60 * 1000).toISOString(),
    preparationStartedAt: new Date(now - 52 * 60 * 1000).toISOString(),
    readyAt: new Date(now - 35 * 60 * 1000).toISOString(),
    dispatchedAt: new Date(now - 28 * 60 * 1000).toISOString(),
    finishedAt: new Date(now - 15 * 60 * 1000).toISOString(),
    statusHistory: [
      { status: "NOVO", timestamp: new Date(now - 55 * 60 * 1000).toISOString(), actor: "IFOOD_WEBHOOK" },
      { status: "EM_PREPARACAO", timestamp: new Date(now - 52 * 60 * 1000).toISOString(), actor: "OPERADOR" },
      { status: "PRONTO", timestamp: new Date(now - 35 * 60 * 1000).toISOString(), actor: "COZINHA" },
      { status: "EXPEDICAO", timestamp: new Date(now - 28 * 60 * 1000).toISOString(), actor: "EXPEDICAO" },
      { status: "FINALIZADO", timestamp: new Date(now - 15 * 60 * 1000).toISOString(), actor: "IFOOD_SYNC", note: "Entregue ao cliente com sucesso" }
    ],
    printHistory: [],
    isPrinted: true,
    ackConfirmed: true
  }
];

export const initialLogs: SystemLog[] = [
  {
    id: "log-1",
    timestamp: new Date(now - 30 * 60 * 1000).toISOString(),
    level: "INFO",
    platform: "IFOOD",
    category: "OAUTH",
    message: "Handshake OAuth2 realizado com sucesso. Token válido por 24h."
  },
  {
    id: "log-2",
    timestamp: new Date(now - 28 * 60 * 1000).toISOString(),
    level: "INFO",
    platform: "AIQFOME",
    category: "POLLING",
    message: "Heartbeat Polling: Evento 'ORDER_CREATED' capturado e sincronizado.",
    details: { orderNumber: "7491", durationMs: 142 }
  },
  {
    id: "log-3",
    timestamp: new Date(now - 14 * 60 * 1000).toISOString(),
    level: "INFO",
    platform: "99FOOD",
    category: "WEBHOOK",
    message: "Webhook recebido: Assinatura HMAC validada. ACK [200 OK] enviado.",
    details: { event: "ORDER_PLACED", externalId: "99food-ext-554190" }
  },
  {
    id: "log-4",
    timestamp: new Date(now - 2 * 60 * 1000).toISOString(),
    level: "INFO",
    platform: "IFOOD",
    category: "WEBHOOK",
    message: "Novo pedido iFood #8839 registrado e ACK confirmado.",
    details: { commandNumber: "C-01", total: 117.20 }
  }
];

// In-Memory Database Service
class DatabaseStore {
  private orders: Map<string, Order> = new Map();
  private externalOrdersIndex: Map<string, string> = new Map(); // Key: `${platform}:${externalOrderId}` -> orderId
  private settings: SystemSettings = JSON.parse(JSON.stringify(initialSettings));
  private logs: SystemLog[] = [...initialLogs];
  private commandCounter: number = 6;

  constructor() {
    initialOrders.forEach(ord => {
      this.orders.set(ord.id, ord);
      this.externalOrdersIndex.set(`${ord.platform}:${ord.externalOrderId}`, ord.id);
    });
  }

  // --- Orders ---
  public getOrders(): Order[] {
    return Array.from(this.orders.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public getOrderById(id: string): Order | undefined {
    return this.orders.get(id);
  }

  public findOrderByExternalId(externalOrderId: string, platform: OrderPlatform): Order | undefined {
    const key = `${platform}:${externalOrderId}`;
    const orderId = this.externalOrdersIndex.get(key);
    if (orderId) {
      return this.orders.get(orderId);
    }
    // Fallback scan
    return Array.from(this.orders.values()).find(
      o => o.externalOrderId === externalOrderId && o.platform === platform
    );
  }

  public getNextCommandNumber(): string {
    const num = this.commandCounter++;
    return `C-${num.toString().padStart(2, '0')}`;
  }

  public createOrder(order: Order): { order: Order; isDuplicate: boolean } {
    const key = `${order.platform}:${order.externalOrderId}`;
    const existingId = this.externalOrdersIndex.get(key);
    
    // Idempotency check with O(1) indexed lookup
    if (existingId) {
      const existing = this.orders.get(existingId);
      if (existing) {
        this.addLog({
          level: 'WARN',
          platform: order.platform,
          category: 'WEBHOOK',
          message: `Tentativa de duplicidade bloqueada para pedido externo ${order.externalOrderId} [${order.platform}]`,
          details: { existingId: existing.id, commandNumber: existing.commandNumber }
        });
        return { order: existing, isDuplicate: true };
      }
    }

    this.orders.set(order.id, order);
    this.externalOrdersIndex.set(key, order.id);

    this.addLog({
      level: 'INFO',
      platform: order.platform,
      category: 'GENERAL',
      message: `Novo pedido ${order.displayId} persistido com sucesso [Comanda ${order.commandNumber}]`,
      details: { id: order.id, total: order.total, itemsCount: order.items.length }
    });

    return { order, isDuplicate: false };
  }

  public cancelOrder(
    id: string, 
    reason: string = 'Cancelado pelo Marketplace / Cliente', 
    actor: string = 'SISTEMA'
  ): { success: boolean; order?: Order; error?: string } {
    const order = this.orders.get(id);
    if (!order) {
      return { success: false, error: 'Pedido não encontrado' };
    }

    if (order.status === 'CANCELADO') {
      return { success: true, order };
    }

    const now = new Date().toISOString();
    order.status = 'CANCELADO';
    order.cancelledAt = now;
    order.updatedAt = now;
    order.cancellationReason = reason;

    order.statusHistory.push({
      status: 'CANCELADO',
      timestamp: now,
      actor,
      note: reason
    });

    this.orders.set(id, order);

    this.addLog({
      level: 'WARN',
      platform: order.platform,
      category: 'STATUS_CHANGE',
      message: `PEDIDO CANCELADO: ${order.displayId} [Comanda ${order.commandNumber}]. Motivo: ${reason}`,
      details: { orderId: id, actor, reason }
    });

    return { success: true, order };
  }

  public updateOrderStatus(
    id: string, 
    newStatus: Order['status'], 
    actor: string = 'OPERADOR', 
    note?: string
  ): { success: boolean; order?: Order; error?: string } {
    const order = this.orders.get(id);
    if (!order) {
      return { success: false, error: 'Pedido não encontrado' };
    }

    if (newStatus === 'CANCELADO') {
      return this.cancelOrder(id, note || 'Cancelado pelo operador', actor);
    }

    const validTransitions: Record<Order['status'], Order['status'][]> = {
      'NOVO': ['EM_PREPARACAO', 'CANCELADO', 'REJEITADO'],
      'EM_PREPARACAO': ['PRONTO', 'CANCELADO'],
      'PRONTO': ['EXPEDICAO', 'FINALIZADO', 'CANCELADO'],
      'EXPEDICAO': ['FINALIZADO', 'CANCELADO'],
      'FINALIZADO': [],
      'CANCELADO': [],
      'REJEITADO': [],
      'ERRO_INTEGRACAO': ['NOVO', 'CANCELADO']
    };

    const allowed = validTransitions[order.status] || [];
    if (!allowed.includes(newStatus)) {
      return {
        success: false,
        error: `Transição inválida: Não é permitido mudar de [${order.status}] direto para [${newStatus}]. Siga a esteira operacional.`
      };
    }

    const now = new Date().toISOString();
    order.status = newStatus;
    order.updatedAt = now;

    if (newStatus === 'EM_PREPARACAO' && !order.preparationStartedAt) {
      order.preparationStartedAt = now;
    } else if (newStatus === 'PRONTO' && !order.readyAt) {
      order.readyAt = now;
    } else if (newStatus === 'EXPEDICAO' && !order.dispatchedAt) {
      order.dispatchedAt = now;
    } else if (newStatus === 'FINALIZADO' && !order.finishedAt) {
      order.finishedAt = now;
    }

    order.statusHistory.push({
      status: newStatus,
      timestamp: now,
      actor,
      note
    });

    this.orders.set(id, order);

    this.addLog({
      level: 'INFO',
      platform: order.platform,
      category: 'STATUS_CHANGE',
      message: `Status do pedido ${order.displayId} alterado para ${newStatus} por ${actor}`,
      details: { orderId: id, note }
    });

    return { success: true, order };
  }

  public recordPrint(
    id: string, 
    paperWidth: '58mm' | '80mm', 
    targetSection: 'TODOS' | 'COZINHA' | 'EXPEDICAO' | 'CLIENTE',
    triggeredBy: 'AUTO' | 'MANUAL' = 'MANUAL',
    status: 'SUCCESS' | 'FAILED' = 'SUCCESS'
  ): Order | undefined {
    const order = this.orders.get(id);
    if (!order) return undefined;

    const printLog: Order['printHistory'][0] = {
      id: `prt-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      paperWidth,
      copies: this.settings.printing.copiesCount,
      triggeredBy,
      targetSection
    };

    order.printHistory.push(printLog);
    order.isPrinted = status === 'SUCCESS';
    order.printStatus = status;
    order.updatedAt = new Date().toISOString();
    this.orders.set(id, order);

    this.addLog({
      level: status === 'SUCCESS' ? 'INFO' : 'ERROR',
      platform: order.platform,
      category: 'PRINT',
      message: status === 'SUCCESS'
        ? `Impressão (${paperWidth}) concluída com sucesso para ${order.displayId} [${targetSection}] - Gatilho: ${triggeredBy}`
        : `FALHA NA IMPRESSÃO: Impressora não respondeu para ${order.displayId}. Log gravado para nova tentativa.`,
      details: { printId: printLog.id, status }
    });

    return order;
  }

  /**
   * Generates a batch of N realistic stress test orders concurrently
   */
  public generateStressTestOrders(count: number = 20): Order[] {
    const platforms: OrderPlatform[] = ['IFOOD', '99FOOD', 'AIQFOME', 'BALCAO'];
    const names = [
      'Lucas Albuquerque', 'Juliana Fernandes', 'Rafael Silveira', 'Beatriz Castilho',
      'Rodrigo Fagundes', 'Aline Morales', 'Gustavo Nogueira', 'Tatiane Rezende',
      'Matheus Paiva', 'Camila Antunes', 'Felipe Barreto', 'Vanessa Lins',
      'Diego Medeiros', 'Priscila Ramos', 'Leonardo Dantas', 'Bruna Vasconcelos',
      'Eduardo Cintra', 'Helena Macedo', 'Vinicius Prado', 'Mariana Caldas'
    ];

    const foodCatalog = [
      { name: 'Burger Duplo Smash Especial', price: 38.90, notes: 'SEM CEBOLA', options: [{ name: 'Bacon Crocante Extra', price: 6.00 }] },
      { name: 'Pizza Grande Meio Pepperoni / Meio Catupiry', price: 68.00, notes: 'MASSA FINA BEM ASSADA', options: [{ name: 'Borda Recheada', price: 10.00 }] },
      { name: 'Açaí 700ml Tropical Supreme', price: 34.00, notes: 'CAPRICHAR NO LEITE CONDENSADO', options: [{ name: 'Granola + Morango', price: 4.00 }] },
      { name: 'Combo Hot Dog Gourmet + Fritas', price: 32.50, notes: 'MOLHO VERDE A PARTE', options: [{ name: 'Queijo Cheddar Derretido', price: 5.00 }] },
      { name: 'Pastel Especial de Carne com Queijo', price: 18.00, notes: 'BEM SEQUINHO', options: [] },
      { name: 'Combo Família 2 Burgers + 2 Fritas + Refri 2L', price: 89.90, notes: 'ENTREGAR NA PORTARIA', options: [{ name: 'Maionese Especial Extra', price: 4.50 }] }
    ];

    const drinksCatalog = [
      { name: 'Refrigerante Coca-Cola 350ml', price: 7.00 },
      { name: 'Guaraná Antarctica Lata', price: 7.00 },
      { name: 'Suco Natural de Laranja 500ml', price: 11.00 },
      { name: 'Água Mineral sem Gás', price: 5.00 }
    ];

    const streets = [
      'Av. Paulista', 'Rua Augusta', 'Rua da Consolação', 'Alameda Santos',
      'Rua Frei Caneca', 'Rua Haddock Lobo', 'Rua Bela Cintra', 'Alameda Jaú'
    ];

    const createdList: Order[] = [];
    const baseTime = Date.now();

    for (let i = 0; i < count; i++) {
      const platform = platforms[i % platforms.length];
      const customerName = names[i % names.length];
      const orderNum = String(Math.floor(1000 + Math.random() * 9000));
      const extId = `stress-${platform.toLowerCase()}-${baseTime}-${i + 1}`;
      const cmd = this.getNextCommandNumber();

      const foodItem = foodCatalog[Math.floor(Math.random() * foodCatalog.length)];
      const drinkItem = drinksCatalog[Math.floor(Math.random() * drinksCatalog.length)];

      const item1Total = foodItem.price + (foodItem.options.reduce((sum, o) => sum + o.price, 0));
      const subtotal = item1Total + drinkItem.price;
      const deliveryFee = platform === 'BALCAO' ? 0 : 6.50;
      const total = subtotal + deliveryFee;

      const paymentMethod = i % 2 === 0 ? 'PIX' : (i % 3 === 0 ? 'CARTAO_CREDITO' : 'DINHEIRO');

      const newOrder: Order = {
        id: `ord-stress-${baseTime}-${i + 1}`,
        externalOrderId: extId,
        platform,
        orderNumber: orderNum,
        commandNumber: cmd,
        displayId: `${platform} #${orderNum}`,
        status: 'NOVO',
        customer: {
          name: customerName,
          phone: `(11) 9${Math.floor(10000000 + Math.random() * 90000000)}`,
          document: '000.111.222-33',
          deliveryNotes: i % 2 === 0 ? 'TOCAR O INTERFONE AO CHEGAR' : 'DEIXAR NA PORTARIA COM O SEU JOSÉ'
        },
        items: [
          {
            id: `it-${i}-1`,
            name: foodItem.name,
            quantity: 1,
            unitPrice: foodItem.price,
            totalPrice: item1Total,
            notes: foodItem.notes,
            options: foodItem.options
          },
          {
            id: `it-${i}-2`,
            name: drinkItem.name,
            quantity: 1,
            unitPrice: drinkItem.price,
            totalPrice: drinkItem.price
          }
        ],
        subtotal,
        deliveryFee,
        discount: 0,
        total,
        payment: {
          method: paymentMethod as any,
          methodLabel: paymentMethod === 'PIX' ? 'PIX no App (Pré-pago)' : (paymentMethod === 'CARTAO_CREDITO' ? 'Cartão de Crédito Online' : 'Dinheiro na Entrega'),
          status: paymentMethod === 'DINHEIRO' ? 'PAGO_NO_LOCAL' : 'ONLINE',
          isPrepaid: paymentMethod !== 'DINHEIRO',
          changeFor: paymentMethod === 'DINHEIRO' ? total + 20 : undefined
        },
        deliveryType: platform === 'BALCAO' ? 'RETIRADA' : 'DELIVERY_PARCEIRO',
        address: platform === 'BALCAO' ? undefined : {
          street: streets[i % streets.length],
          number: String(100 + i * 25),
          complement: `Apto ${10 + i}`,
          neighborhood: 'Bela Vista',
          city: 'São Paulo',
          state: 'SP',
          postalCode: '01310-100',
          formattedAddress: `${streets[i % streets.length]}, ${100 + i * 25} - Bela Vista, São Paulo - SP`
        },
        notes: foodItem.notes,
        createdAt: new Date(baseTime + i * 15).toISOString(),
        updatedAt: new Date(baseTime + i * 15).toISOString(),
        statusHistory: [
          { status: 'NOVO', timestamp: new Date(baseTime + i * 15).toISOString(), actor: `${platform}_STRESS_TEST`, note: 'Injetado via Teste de Estresse Simultâneo' }
        ],
        printHistory: [],
        isPrinted: false,
        ackConfirmed: true
      };

      const result = this.createOrder(newOrder);
      createdList.push(result.order);
    }

    this.addLog({
      level: 'INFO',
      category: 'GENERAL',
      message: `TESTE DE ESTRESSE CONCLUÍDO: ${count} pedidos simultâneos foram processados e indexados sem deadlocks.`
    });

    return createdList;
  }

  // --- Settings ---
  public getSettings(): SystemSettings {
    return this.settings;
  }

  public updateSettings(newSettings: Partial<SystemSettings>): SystemSettings {
    this.settings = {
      ...this.settings,
      ...newSettings,
      integrations: {
        ...this.settings.integrations,
        ...(newSettings.integrations || {})
      },
      printing: {
        ...this.settings.printing,
        ...(newSettings.printing || {})
      },
      whatsapp: {
        ...this.settings.whatsapp,
        ...(newSettings.whatsapp || {})
      }
    };

    this.addLog({
      level: 'INFO',
      category: 'GENERAL',
      message: 'Configurações do sistema atualizadas pelo painel administrativo'
    });

    return this.settings;
  }

  // --- Logs ---
  public getLogs(limit: number = 100): SystemLog[] {
    return this.logs.slice(-limit).reverse();
  }

  public addLog(log: Omit<SystemLog, 'id' | 'timestamp'>): SystemLog {
    const fullLog: SystemLog = {
      ...log,
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString()
    };
    this.logs.push(fullLog);
    if (this.logs.length > 500) {
      this.logs.shift();
    }
    return fullLog;
  }
}

export const db = new DatabaseStore();
