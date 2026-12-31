import { Product } from '../../domain/product/product';
import { ProductChanges } from '../../domain/product/types';
import { ProductsRepository } from '../../repository/products.repository';
import { ProductNotFoundError } from './get-product.use-case';

export interface UpdateProductInput {
  productId: string;
  changes: ProductChanges;
}

export class UpdateProductUseCase {
  constructor(private readonly repository: ProductsRepository) {}

  async execute(input: UpdateProductInput): Promise<Product> {
    const product = await this.repository.findById(input.productId);
    if (!product) throw new ProductNotFoundError();

    const updated = product.update(input.changes);
    const result = await this.repository.update(
      input.productId,
      {
        name: updated.name,
        description: updated.description,
        price: updated.price,
        active: updated.active,
      },
      updated.updatedAt,
    );

    if (!result) throw new ProductNotFoundError();
    return result;
  }
}
