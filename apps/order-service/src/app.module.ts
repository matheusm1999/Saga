import { Controller, Get, Module } from '@nestjs/common';
import { OrdersModule } from './orders/orders.module';

@Controller('health')
class HealthController {
  @Get()
  check() {
    return { service: 'order-service', status: 'ok' };
  }
}

@Module({
  imports: [OrdersModule],
  controllers: [HealthController],
})
export class AppModule {}
