import { Controller, Get, Module } from '@nestjs/common';
import { PaymentsModule } from './payments/payments.module';

@Controller('health')
class HealthController {
  @Get()
  check() {
    return { service: 'payment-service', status: 'ok' };
  }
}

@Module({ imports: [PaymentsModule], controllers: [HealthController] })
export class AppModule {}
