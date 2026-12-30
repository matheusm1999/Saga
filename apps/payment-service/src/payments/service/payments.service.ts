import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { CreatePaymentDto } from "../dto/create-payment.dto";
import { PaymentStatus } from "../entity/enums/payment-status.enum";
import { Payment } from "../entity/payment.entity";
import { PaymentsRepository } from "../repository/payments.repository";

@Injectable()
export class PaymentsService {
  constructor(private readonly repository: PaymentsRepository) {}

  async get(id: string): Promise<Payment> {
    if (!this.isUuid(id)) throw new BadRequestException("Invalid payment id");
    const payment = await this.repository.findById(id);
    if (!payment) throw new NotFoundException("Payment not found");
    return payment;
  }

  create(body: CreatePaymentDto): Promise<Payment> {
    const orderId = this.requiredText(body.orderId, "orderId");
    if (!this.isUuid(orderId))
      throw new BadRequestException("orderId must be a UUID");

    if (
      body.amount === undefined ||
      !Number.isFinite(body.amount) ||
      body.amount < 0
    ) {
      throw new BadRequestException("amount must be a non-negative number");
    }

    if (
      body.outcome !== PaymentStatus.APPROVED &&
      body.outcome !== PaymentStatus.REJECTED
    ) {
      throw new BadRequestException("outcome must be APPROVED or REJECTED");
    }

    const now = new Date();
    return this.repository.create({
      orderId,
      amount: this.roundMoney(body.amount),
      status: body.outcome,
      createdAt: now,
      updatedAt: now,
    });
  }

  list(): Promise<Payment[]> {
    return this.repository.findAll();
  }

  private requiredText(value: string | undefined, field: string): string {
    if (!value || value.trim().length === 0) {
      throw new BadRequestException(`${field} must be a non-empty string`);
    }
    return value.trim();
  }

  private roundMoney(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    );
  }
}
