import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CreatePaymentDto } from "../dto/create-payment.dto";
import { PaymentResponseDto } from "../dto/payment-response.dto";
import { PaymentsService } from "../service/payments.service";

@Controller("payments")
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Get(":id")
  async get(@Param("id") id: string): Promise<PaymentResponseDto> {
    return PaymentResponseDto.from(await this.payments.get(id));
  }

  @Get()
  async list(): Promise<PaymentResponseDto[]> {
    return (await this.payments.list()).map(PaymentResponseDto.from);
  }

  @Post()
  async create(@Body() body: CreatePaymentDto): Promise<PaymentResponseDto> {
    return PaymentResponseDto.from(await this.payments.create(body));
  }
}
