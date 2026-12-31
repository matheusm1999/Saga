import { Product } from '../../domain/product/product';
import { ProductRepositoryPort } from '../../domain/product/product-repository.port';

export interface GetProductInput {
  productId: string;
}

export class ProductNotFoundError extends Error {
  constructor() {
    super('Product not found');
    this.name = 'ProductNotFoundError';
  }
}

export class GetProductUseCase {
  constructor(private readonly repository: ProductRepositoryPort) {}

  async execute(input: GetProductInput): Promise<Product> {
    const product = await this.repository.findById(input.productId);
    if (!product) throw new ProductNotFoundError();
    return product;
  }
}
