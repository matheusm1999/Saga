import { Product } from '../../domain/product/product';
import { ProductRepositoryPort } from '../../domain/product/product-repository.port';

export class ListProductsUseCase {
  constructor(private readonly repository: ProductRepositoryPort) {}

  execute(): Promise<Product[]> {
    return this.repository.findAll();
  }
}
