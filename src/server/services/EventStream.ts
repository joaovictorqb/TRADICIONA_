import { Response } from 'express';

interface SSEClient {
  id: string;
  res: Response;
}

class EventStreamService {
  private clients: Map<string, SSEClient> = new Map();

  public addClient(id: string, res: Response): void {
    this.clients.set(id, { id, res });
    
    // Send initial handshake
    res.write(`data: ${JSON.stringify({ type: 'CONNECTED', clientId: id, timestamp: new Date().toISOString() })}\n\n`);
  }

  public removeClient(id: string): void {
    this.clients.delete(id);
  }

  public broadcast(eventType: string, data: any): void {
    const payload = JSON.stringify({ type: eventType, data, timestamp: new Date().toISOString() });
    this.clients.forEach(client => {
      try {
        client.res.write(`data: ${payload}\n\n`);
      } catch (err) {
        this.clients.delete(client.id);
      }
    });
  }

  public getConnectedClientsCount(): number {
    return this.clients.size;
  }
}

export const eventStream = new EventStreamService();
