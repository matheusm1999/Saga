import { Order } from '../entity/order.entity';
import { OrderItem } from '../entity/order-item.entity';
import { OrderStatus } from '../entity/enums/order-status.enum';

export class OrderItemResponseDto {
  constructor(
    public readonly id: string,
    public readonly productId: string,
    public readonly quantity: number,
    public readonly unitPrice: number,
  ) {}

  static fromItem(item: OrderItem): OrderItemResponseDto {
    return new OrderItemResponseDto(item.id, item.productId, item.quantity, item.unitPrice);
  }
}

export class OrderResponseDto {
  constructor(
    public readonly id: string,
    public readonly customerId: string,
    public readonly status: OrderStatus,
    public readonly total: number,
    public readonly items: OrderItemResponseDto[],
    public readonly createdAt: string,
    public readonly updatedAt: string,
  ) {}

  static from(order: Order): OrderResponseDto {
    return new OrderResponseDto(
      order.id,
      order.customerId,
      order.status,
      order.total,
      order.items.map(OrderItemResponseDto.fromItem),
      order.createdAt.toISOString(),
      order.updatedAt.toISOString(),
    );
  }
}
