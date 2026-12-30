import { Module } from '@nestjs/common';
import { ProductsController } from './controller/products.controller';
import { ProductsRepository } from './repository/products.repository';
import { ProductsService } from './service/products.service';

@Module({
  controllers: [ProductsController],
  providers: [ProductsRepository, ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
