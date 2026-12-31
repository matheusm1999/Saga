import { Product } from '../../domain/product/product';
import { ProductRepositoryPort } from '../../domain/product/product-repository.port';
import { ProductChanges } from '../../domain/product/types';
import { ProductNotFoundError } from './get-product.use-case';

export interface UpdateProductInput {
  productId: string;
  changes: ProductChanges;
}

export class UpdateProductUseCase {
  constructor(private readonly repository: ProductRepositoryPort) {}

  async execute(input: UpdateProductInput): Promise<Product> {
    const product = await this.repository.findById(input.productId);
    if (!product) throw new ProductNotFoundError();

    const updated = product.update(input.changes);
    const result = await this.repository.update(updated);

    if (!result) throw new ProductNotFoundError();
    return result;
  }
}
