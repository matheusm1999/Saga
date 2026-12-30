import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { OrdersRepository } from '../repository/orders.repository';
import { CreateOrderDto, CreateOrderItemDto } from '../dto/create-order.dto';
import { Order } from '../entity/order.entity';
import { OrderStatus } from '../entity/enums/order-status.enum';
import { OrderIntegrationsService } from './order-integrations.service';

export interface OrderCheckout {
  order: Order;
  payment: {
    id: string;
    orderId: string;
    amount: number;
    status: 'APPROVED' | 'REJECTED';
    createdAt: string;
    updatedAt: string;
  };
}

@Injectable()
export class OrdersService {
  constructor(
    private readonly repository: OrdersRepository,
    private readonly integrations: OrderIntegrationsService,
  ) {}

  list(): Promise<Order[]> {
    return this.repository.findAll();
  }

  async get(id: string): Promise<Order> {
    if (!this.isUuid(id)) throw new BadRequestException('Invalid order id');
    const order = await this.repository.findById(id);
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async create(body: CreateOrderDto): Promise<OrderCheckout> {
    const customerId = this.requiredText(body.customerId, 'customerId');
    if (!Array.isArray(body.items) || body.items.length === 0) {
      throw new BadRequestException('items must be a non-empty array');
    }

    const items = await Promise.all(body.items.map((item) => this.parseItem(item)));
    const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const now = new Date();

    const order = await this.repository.create(
      { customerId, total: this.roundMoney(total), createdAt: now, updatedAt: now },
      items,
    );

    const payment = await this.integrations.createPayment(
      order.id,
      order.total,
      body.paymentOutcome ?? 'APPROVED',
    );
    const status = payment.status === 'APPROVED' ? OrderStatus.CONFIRMED : OrderStatus.CANCELED;
    const updatedOrder = await this.repository.updateStatus(order.id, status, new Date());
    return { order: updatedOrder ?? order, payment };
  }

  private async parseItem(item: CreateOrderItemDto) {
    const productId = this.requiredText(item.productId, 'productId');
    const quantity = this.quantity(item.quantity);
    const product = await this.integrations.getProduct(productId);
    if (!product.active) throw new BadRequestException(`Product ${productId} is inactive`);
    return {
      productId,
      quantity,
      unitPrice: this.price(product.price),
    };
  }

  private requiredText(value: string | undefined, field: string): string {
    if (!value || value.trim().length === 0) {
      throw new BadRequestException(`${field} must be a non-empty string`);
    }
    return value.trim();
  }

  private quantity(value: number | undefined): number {
    if (value === undefined || !Number.isInteger(value) || value <= 0) {
      throw new BadRequestException('quantity must be a positive integer');
    }
    return value;
  }

  private price(value: number | undefined): number {
    if (value === undefined || !Number.isFinite(value) || value < 0) {
      throw new BadRequestException('unitPrice must be a non-negative number');
    }
    return this.roundMoney(value);
  }

  private roundMoney(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
  }
}
