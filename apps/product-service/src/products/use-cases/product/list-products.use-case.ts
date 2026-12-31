import { Product } from '../../domain/product/product';
import { ProductsRepository } from '../../repository/products.repository';

export class ListProductsUseCase {
  constructor(private readonly repository: ProductsRepository) {}

  execute(): Promise<Product[]> {
    return this.repository.findAll();
  }
}
