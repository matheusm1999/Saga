import { Module } from '@nestjs/common';
import { PostgresDatabase } from '../database/postgres.database';
import { OrdersController } from './controller/orders.controller';
import { OrdersRepository } from './repository/orders.repository';
import { OrdersService } from './service/orders.service';
import { OrderIntegrationsService } from './service/order-integrations.service';

@Module({
  controllers: [OrdersController],
  providers: [PostgresDatabase, OrdersRepository, OrderIntegrationsService, OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
