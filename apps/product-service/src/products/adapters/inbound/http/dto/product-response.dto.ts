import { Product } from '../../../../domain/product/product';

export class ProductResponseDto {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string,
    public readonly price: number,
    public readonly active: boolean,
    public readonly createdAt: string,
    public readonly updatedAt: string,
  ) {}

  static from(product: Product): ProductResponseDto {
    return new ProductResponseDto(
      product.id,
      product.name,
      product.description,
      product.price,
      product.active,
      product.createdAt.toISOString(),
      product.updatedAt.toISOString(),
    );
  }
}
