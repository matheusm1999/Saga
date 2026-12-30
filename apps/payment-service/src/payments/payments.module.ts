import { Module } from '@nestjs/common';
import { PostgresDatabase } from '../database/postgres.database';
import { PaymentsController } from './controller/payments.controller';
import { PaymentsRepository } from './repository/payments.repository';
import { PaymentsService } from './service/payments.service';

@Module({
  controllers: [PaymentsController],
  providers: [PostgresDatabase, PaymentsRepository, PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
