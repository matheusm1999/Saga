import { HttpException, Injectable, ServiceUnavailableException } from '@nestjs/common';

interface ProductResponse {
  id: string;
  price: number;
  active: boolean;
}

interface PaymentResponse {
  id: string;
  orderId: string;
  amount: number;
  status: 'APPROVED' | 'REJECTED';
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class OrderIntegrationsService {
  private readonly productServiceUrl = process.env.PRODUCT_SERVICE_URL ?? 'http://localhost:3001';
  private readonly paymentServiceUrl = process.env.PAYMENT_SERVICE_URL ?? 'http://localhost:3003';

  async getProduct(id: string): Promise<ProductResponse> {
    return this.request<ProductResponse>(`${this.productServiceUrl}/products/${id}`);
  }

  async createPayment(orderId: string, amount: number, outcome: 'APPROVED' | 'REJECTED'): Promise<PaymentResponse> {
    return this.request<PaymentResponse>(`${this.paymentServiceUrl}/payments`, {
      method: 'POST',
      body: JSON.stringify({ orderId, amount, outcome }),
      headers: { 'content-type': 'application/json' },
    });
  }

  private async request<T>(url: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
      response = await fetch(url, init);
    } catch {
      throw new ServiceUnavailableException(`Unable to reach downstream service: ${url}`);
    }

    const body = (await response.json().catch(() => undefined)) as { message?: string } | undefined;
    if (!response.ok) {
      if (response.status >= 400 && response.status < 500) {
        throw new HttpException(
          body?.message ?? `Downstream request failed with status ${response.status}`,
          response.status,
        );
      }
      throw new ServiceUnavailableException(body?.message ?? `Downstream request failed with status ${response.status}`);
    }
    return body as T;
  }
}
