import { Product } from '../../domain/product/product';
import { CreateProductInput as ProductCreateInput } from '../../domain/product/types';
import { ProductsRepository } from '../../repository/products.repository';

export interface CreateProductInput {
  name: string;
  description: string;
  price: number;
}

export class CreateProductUseCase {
  constructor(private readonly repository: ProductsRepository) {}

  execute(input: CreateProductInput): Promise<Product> {
    const now = new Date();
    const productInput: ProductCreateInput = {
      name: input.name,
      description: input.description,
      price: input.price,
      active: true,
      createdAt: now,
    };

    return this.repository.create(Product.create(productInput, now));
  }
}
