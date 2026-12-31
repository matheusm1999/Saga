import { Product } from './product';

export abstract class ProductRepositoryPort {
  abstract findAll(): Promise<Product[]>;

  abstract findById(id: string): Promise<Product | null>;

  abstract create(product: Product): Promise<Product>;

  abstract update(product: Product): Promise<Product | null>;
}
