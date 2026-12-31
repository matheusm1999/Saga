import { Product } from '../../domain/product/product';
import { ProductRepositoryPort } from '../../domain/product/product-repository.port';
import { ProductNotFoundError } from './get-product.use-case';

export interface DeactivateProductInput {
  productId: string;
}

export class DeactivateProductUseCase {
  constructor(private readonly repository: ProductRepositoryPort) {}

  async execute(input: DeactivateProductInput): Promise<Product> {
    const product = await this.repository.findById(input.productId);
    if (!product) throw new ProductNotFoundError();

    const updated = product.deactivate();
    const result = await this.repository.update(updated);

    if (!result) throw new ProductNotFoundError();
    return result;
  }
}
