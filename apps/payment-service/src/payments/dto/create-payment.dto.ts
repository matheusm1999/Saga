import { PaymentStatus } from '../entity/enums/payment-status.enum';

export class CreatePaymentDto {
  orderId?: string;
  amount?: number;
  outcome?: PaymentStatus.APPROVED | PaymentStatus.REJECTED;
}
