import { Order, OrderPlatform, OrderStatus, IntegrationCredentials } from '../../types/index.ts';

export interface AdapterTestResult {
  success: boolean;
  message: string;
  latencyMs: number;
  details?: any;
}

export abstract class IntegrationAdapter {
  protected credentials: IntegrationCredentials;

  constructor(credentials: IntegrationCredentials) {
    this.credentials = credentials;
  }

  public abstract get platform(): OrderPlatform;

  public updateCredentials(credentials: IntegrationCredentials): void {
    this.credentials = credentials;
  }

  public abstract authenticate(): Promise<{ success: boolean; token?: string; error?: string }>;

  public abstract fetchPendingEvents(): Promise<{ eventId: string; code: string; orderPayload: any }[]>;

  public abstract acknowledgeEvents(eventIds: string[]): Promise<boolean>;

  public abstract updateOrderStatus(externalOrderId: string, status: OrderStatus, reason?: string): Promise<boolean>;

  public abstract testConnection(): Promise<AdapterTestResult>;

  public abstract handleWebhook(payload: any, signature?: string): Promise<{ success: boolean; order?: Order; isDuplicate?: boolean; error?: string }>;
}
