export type OrderPlatform = 'IFOOD' | '99FOOD' | 'AIQFOME' | 'BALCAO' | 'WHATSAPP';

export type OrderStatus = 
  | 'NOVO' 
  | 'EM_PREPARACAO' 
  | 'PRONTO' 
  | 'EXPEDICAO' 
  | 'FINALIZADO' 
  | 'CANCELADO' 
  | 'REJEITADO'
  | 'ERRO_INTEGRACAO';

export type PaymentMethod = 
  | 'CARTAO_CREDITO' 
  | 'CARTAO_DEBITO' 
  | 'PIX' 
  | 'DINHEIRO' 
  | 'VALE_REFEICAO' 
  | 'OUTRO';

export type PaymentStatus = 'ONLINE' | 'PAGO_NO_LOCAL' | 'PENDENTE' | 'ESTORNADO';

export type DeliveryType = 'DELIVERY_PROPRIO' | 'DELIVERY_PARCEIRO' | 'RETIRADA' | 'CONSUMO_LOCAL';

export interface OrderItemOption {
  name: string;
  quantity?: number;
  price: number;
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  notes?: string;
  options?: OrderItemOption[];
}

export interface CustomerInfo {
  name: string;
  phone: string;
  document?: string;
  email?: string;
  deliveryNotes?: string;
}

export interface AddressInfo {
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string;
  reference?: string;
  formattedAddress: string;
}

export interface PaymentInfo {
  method: PaymentMethod;
  methodLabel: string;
  status: PaymentStatus;
  changeFor?: number; // Troco para
  isPrepaid: boolean; // Se pago online
}

export interface CourierInfo {
  name?: string;
  phone?: string;
  vehicleType?: 'MOTO' | 'BICICLETA' | 'CARRO' | 'A_PE';
  plate?: string;
  pickupCode?: string;
}

export interface StatusTransition {
  status: OrderStatus;
  timestamp: string;
  actor: string; // 'SISTEMA' | 'OPERADOR' | 'IFOOD_SYNC' etc.
  note?: string;
}

export interface PrintLog {
  id: string;
  timestamp: string;
  printerName?: string;
  paperWidth: '58mm' | '80mm';
  copies: number;
  triggeredBy: 'AUTO' | 'MANUAL';
  targetSection: 'TODOS' | 'COZINHA' | 'EXPEDICAO' | 'CLIENTE';
}

export interface Order {
  id: string;
  externalOrderId: string;
  platform: OrderPlatform;
  orderNumber: string; // Ex: "#4920" ou "4920"
  commandNumber: string; // Ex: "C-12" ou "12"
  displayId: string;
  status: OrderStatus;
  customer: CustomerInfo;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  payment: PaymentInfo;
  deliveryType: DeliveryType;
  courier?: CourierInfo;
  address?: AddressInfo;
  notes?: string;
  internalNotes?: string;
  createdAt: string;
  updatedAt: string;
  preparationStartedAt?: string;
  readyAt?: string;
  dispatchedAt?: string;
  finishedAt?: string;
  cancelledAt?: string;
  statusHistory: StatusTransition[];
  printHistory: PrintLog[];
  isPrinted: boolean;
  printStatus?: 'SUCCESS' | 'FAILED' | 'PENDING';
  cancellationReason?: string;
  ackConfirmed: boolean;
  rawPayload?: any;
}

export interface IntegrationCredentials {
  platform: OrderPlatform;
  enabled: boolean;
  clientId: string;
  clientSecret: string;
  merchantId: string;
  token?: string;
  tokenExpiresAt?: string;
  webhookSecret?: string;
  status: 'CONECTADO' | 'VERIFICANDO' | 'DESCONECTADO' | 'ERRO';
  lastSyncAt?: string;
  errorMessage?: string;
  autoAcceptOrders: boolean;
  pollingIntervalSeconds: number;
}

export interface PrintSettings {
  enabled: boolean;
  paperSize: '58mm' | '80mm';
  defaultPrinter: string;
  copiesCount: number;
  autoPrintOnNew: boolean;
  autoPrintOnAccept: boolean;
  autoPrintOnKitchen: boolean;
  autoPrintOnExpedition: boolean;
  includeCustomerData: boolean;
  includeDeliveryFee: boolean;
  customHeader: string;
  customFooter: string;
  fontSize: 'COMPACTA' | 'NORMAL' | 'GRANDE';
}

export interface WhatsAppSettings {
  enabled: boolean;
  apiUrl: string;
  apiToken: string;
  phoneFrom: string;
  notifyOnNewOrder: boolean;
  notifyOnAccepted: boolean;
  notifyOnReady: boolean;
  notifyOnDispatched: boolean;
  notifyOnCancelled: boolean;
  templateNew: string;
  templateDispatched: string;
}

export interface SystemSettings {
  restaurantName: string;
  restaurantDocument: string;
  restaurantPhone: string;
  restaurantAddress: string;
  soundAlertsEnabled: boolean;
  soundVolume: number;
  fallbackPollingActive: boolean;
  integrations: Record<OrderPlatform, IntegrationCredentials>;
  printing: PrintSettings;
  whatsapp: WhatsAppSettings;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  platform?: OrderPlatform;
  category: 'WEBHOOK' | 'POLLING' | 'PRINT' | 'STATUS_CHANGE' | 'OAUTH' | 'GENERAL';
  message: string;
  details?: any;
  errorStack?: string;
}

export interface DashboardMetrics {
  totalOrdersToday: number;
  newOrders: number;
  preparingOrders: number;
  readyOrders: number;
  dispatchingOrders: number;
  finishedOrders: number;
  cancelledOrders: number;
  revenueToday: number;
  averageTicket: number;
  averagePreparationMinutes: number;
  averageDeliveryMinutes: number;
  platformCounts: Record<OrderPlatform, number>;
}
