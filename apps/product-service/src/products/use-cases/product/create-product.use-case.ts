import { Product } from '../../domain/product/product';
import { ProductRepositoryPort } from '../../domain/product/product-repository.port';
import { CreateProductInput as ProductCreateInput } from '../../domain/product/types';

export interface CreateProductInput {
  name: string;
  description: string;
  price: number;
}

export class CreateProductUseCase {
  constructor(private readonly repository: ProductRepositoryPort) {}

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
