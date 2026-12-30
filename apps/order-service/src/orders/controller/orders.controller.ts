import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateOrderDto } from '../dto/create-order.dto';
import { OrderResponseDto } from '../dto/order-response.dto';
import { OrdersService } from '../service/orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  async list() {
    return (await this.orders.list()).map(OrderResponseDto.from);
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return OrderResponseDto.from(await this.orders.get(id));
  }

  @Post()
  async create(@Body() body: CreateOrderDto) {
    const result = await this.orders.create(body);
    return {
      order: OrderResponseDto.from(result.order),
      payment: result.payment,
    };
  }
}
