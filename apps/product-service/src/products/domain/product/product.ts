import { CreateProductInput, ProductChanges, ProductProps } from './types';

export class Product {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly active: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  private constructor(props: ProductProps) {
    this.id = props.id;
    this.name = props.name;
    this.description = props.description;
    this.price = props.price;
    this.active = props.active;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  static create(input: CreateProductInput, now = new Date()): Product {
    return new Product({
      id: input.id ?? '',
      name: Product.normalizeText(input.name, 'name'),
      description: Product.normalizeText(input.description, 'description'),
      price: Product.validatePrice(input.price),
      active: input.active,
      createdAt: input.createdAt,
      updatedAt: now,
    });
  }

  static reconstitute(props: ProductProps): Product {
    Product.validateText(props.name, 'name');
    Product.validateText(props.description, 'description');
    Product.validatePrice(props.price);
    return new Product(props);
  }

  update(changes: ProductChanges, now = new Date()): Product {
    return Product.reconstitute({
      id: this.id,
      name:
        changes.name === undefined
          ? this.name
          : Product.normalizeText(changes.name, 'name'),
      description:
        changes.description === undefined
          ? this.description
          : Product.normalizeText(changes.description, 'description'),
      price:
        changes.price === undefined
          ? this.price
          : Product.validatePrice(changes.price),
      active: changes.active === undefined ? this.active : changes.active,
      createdAt: this.createdAt,
      updatedAt: now,
    });
  }

  deactivate(now = new Date()): Product {
    return this.update({ active: false }, now);
  }

  private static normalizeText(value: string, field: string): string {
    Product.validateText(value, field);
    return value.trim();
  }

  private static validateText(value: string, field: string): void {
    if (!value || value.trim().length === 0) {
      throw new Error(`${field} must be a non-empty string`);
    }
  }

  private static validatePrice(value: number): number {
    if (!Number.isFinite(value) || value < 0) {
      throw new Error('price must be a non-negative number');
    }
    return value;
  }
}
