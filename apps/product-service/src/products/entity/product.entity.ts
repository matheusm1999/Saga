export interface ProductChanges {
  name?: string;
  description?: string;
  price?: number;
  active?: boolean;
}

export interface ProductAttributes {
  id?: string;
  name: string;
  description: string;
  price: number;
  active: boolean;
  createdAt: Date;
}

export class Product {
  private constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string,
    public readonly price: number,
    public readonly active: boolean,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {
    Product.validateText(name, "name");
    Product.validateText(description, "description");
    Product.validatePrice(price);
  }

  static create(attributes: ProductAttributes, now = new Date()): Product {
    return new Product(
      attributes.id ?? "",
      Product.normalizeText(attributes.name, "name"),
      Product.normalizeText(attributes.description, "description"),
      Product.validatePrice(attributes.price),
      attributes.active,
      attributes.createdAt,
      now,
    );
  }

  update(changes: ProductChanges, now = new Date()): Product {
    return new Product(
      this.id,
      changes.name === undefined
        ? this.name
        : Product.normalizeText(changes.name, "name"),
      changes.description === undefined
        ? this.description
        : Product.normalizeText(changes.description, "description"),
      changes.price === undefined
        ? this.price
        : Product.validatePrice(changes.price),
      changes.active === undefined ? this.active : changes.active,
      this.createdAt,
      now,
    );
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
      throw new Error("price must be a non-negative number");
    }
    return value;
  }
}
