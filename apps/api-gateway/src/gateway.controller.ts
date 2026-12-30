import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import {
  GatewayHttpService,
  GatewayOrderRequest,
  GatewayPaymentRequest,
  GatewayProductRequest,
} from './service/gateway-http.service';

@Controller('products')
export class GatewayProductsController {
  constructor(private readonly http: GatewayHttpService) {}

  @Get()
  list() { return this.http.products('/products'); }

  @Get(':id')
  get(@Param('id') id: string) { return this.http.products(`/products/${id}`); }

  @Post()
  create(@Body() body: GatewayProductRequest) {
    return this.http.products('/products', this.json('POST', body));
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: GatewayProductRequest) {
    return this.http.products(`/products/${id}`, this.json('PATCH', body));
  }

  @Delete(':id')
  deactivate(@Param('id') id: string) {
    return this.http.products(`/products/${id}`, { method: 'DELETE' });
  }

  private json(method: string, body: object): RequestInit {
    return { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) };
  }
}

@Controller('orders')
export class GatewayOrdersController {
  constructor(private readonly http: GatewayHttpService) {}

  @Get()
  list() { return this.http.orders('/orders'); }

  @Get(':id')
  get(@Param('id') id: string) { return this.http.orders(`/orders/${id}`); }

  @Post()
  create(@Body() body: GatewayOrderRequest) {
    return this.http.orders('/orders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  }
}

@Controller('payments')
export class GatewayPaymentsController {
  constructor(private readonly http: GatewayHttpService) {}

  @Get()
  list() { return this.http.payments('/payments'); }

  @Get(':id')
  get(@Param('id') id: string) { return this.http.payments(`/payments/${id}`); }

  @Post()
  create(@Body() body: GatewayPaymentRequest) {
    return this.http.payments('/payments', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  }
}
