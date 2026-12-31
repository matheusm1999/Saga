import { Module } from '@nestjs/common';
import { ProductsHttpAdapter } from './adapters/inbound/http/products.controller';
import { ProductsMongoRepository } from './adapters/outbound/mongo/products-mongo.repository';
import { ProductRepositoryPort } from './domain/product/product-repository.port';
import { CreateProductUseCase } from './use-cases/product/create-product.use-case';
import { DeactivateProductUseCase } from './use-cases/product/deactivate-product.use-case';
import { GetProductUseCase } from './use-cases/product/get-product.use-case';
import { ListProductsUseCase } from './use-cases/product/list-products.use-case';
import { UpdateProductUseCase } from './use-cases/product/update-product.use-case';

@Module({
  controllers: [ProductsHttpAdapter],
  providers: [
    ProductsMongoRepository,
    {
      provide: ProductRepositoryPort,
      useExisting: ProductsMongoRepository,
    },
    CreateProductUseCase,
    DeactivateProductUseCase,
    GetProductUseCase,
    ListProductsUseCase,
    UpdateProductUseCase,
  ],
})
export class ProductsModule {}
