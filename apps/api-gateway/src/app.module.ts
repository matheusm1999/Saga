import { Controller, Get, Module } from '@nestjs/common';
import { GatewayHttpService } from './service/gateway-http.service';
import {
  GatewayOrdersController,
  GatewayPaymentsController,
  GatewayProductsController,
} from './gateway.controller';

@Controller('health')
class HealthController {
  @Get()
  check() {
    return { service: 'api-gateway', status: 'ok' };
  }
}

@Module({
  controllers: [
    HealthController,
    GatewayProductsController,
    GatewayOrdersController,
    GatewayPaymentsController,
  ],
  providers: [GatewayHttpService],
})
export class AppModule {}
