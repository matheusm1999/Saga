import { PaymentStatus } from '../entity/enums/payment-status.enum';
import { Payment } from '../entity/payment.entity';

export class PaymentResponseDto {
  constructor(
    public readonly id: string,
    public readonly orderId: string,
    public readonly amount: number,
    public readonly status: PaymentStatus,
    public readonly createdAt: string,
    public readonly updatedAt: string,
  ) {}

  static from(payment: Payment): PaymentResponseDto {
    return new PaymentResponseDto(
      payment.id,
      payment.orderId,
      payment.amount,
      payment.status,
      payment.createdAt.toISOString(),
      payment.updatedAt.toISOString(),
    );
  }
}
