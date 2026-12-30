import { HttpException, Injectable, ServiceUnavailableException } from '@nestjs/common';

export interface GatewayProductRequest {
  name?: string;
  description?: string;
  price?: number;
  active?: boolean;
}

export interface GatewayOrderRequest {
  customerId?: string;
  items?: Array<{ productId?: string; quantity?: number }>;
  paymentOutcome?: 'APPROVED' | 'REJECTED';
}

export interface GatewayPaymentRequest {
  orderId?: string;
  amount?: number;
  outcome?: 'APPROVED' | 'REJECTED';
}

@Injectable()
export class GatewayHttpService {
  private readonly urls = {
    products: process.env.PRODUCT_SERVICE_URL ?? 'http://localhost:3001',
    orders: process.env.ORDER_SERVICE_URL ?? 'http://localhost:3002',
    payments: process.env.PAYMENT_SERVICE_URL ?? 'http://localhost:3003',
  };

  products<T>(path: string, init?: RequestInit): Promise<T> {
    return this.request<T>(`${this.urls.products}${path}`, init);
  }

  orders<T>(path: string, init?: RequestInit): Promise<T> {
    return this.request<T>(`${this.urls.orders}${path}`, init);
  }

  payments<T>(path: string, init?: RequestInit): Promise<T> {
    return this.request<T>(`${this.urls.payments}${path}`, init);
  }

  private async request<T>(url: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
      response = await fetch(url, init);
    } catch {
      throw new ServiceUnavailableException(`Unable to reach downstream service: ${url}`);
    }

    const body = await response.json().catch(() => undefined);
    if (!response.ok) {
      if (response.status >= 400 && response.status < 500) {
        throw new HttpException(
          (body as { message?: string } | undefined)?.message ??
            `Downstream request failed with status ${response.status}`,
          response.status,
        );
      }
      throw new ServiceUnavailableException(
        (body as { message?: string } | undefined)?.message ??
          `Downstream request failed with status ${response.status}`,
      );
    }
    return body as T;
  }
}
