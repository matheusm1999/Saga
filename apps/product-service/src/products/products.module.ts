import { Module } from '@nestjs/common';
import { ProductsController } from './controller/products.controller';
import { ProductsRepository } from './repository/products.repository';
import { ProductRepositoryPort } from './domain/product/product-repository.port';
import { ProductsService } from './service/products.service';
import { CreateProductUseCase } from './use-cases/product/create-product.use-case';
import { DeactivateProductUseCase } from './use-cases/product/deactivate-product.use-case';
import { GetProductUseCase } from './use-cases/product/get-product.use-case';
import { ListProductsUseCase } from './use-cases/product/list-products.use-case';
import { UpdateProductUseCase } from './use-cases/product/update-product.use-case';

@Module({
  controllers: [ProductsController],
  providers: [
    ProductsRepository,
    {
      provide: ProductRepositoryPort,
      useExisting: ProductsRepository,
    },
    CreateProductUseCase,
    DeactivateProductUseCase,
    GetProductUseCase,
    ListProductsUseCase,
    UpdateProductUseCase,
    ProductsService,
  ],
  exports: [ProductsService],
})
export class ProductsModule {}
