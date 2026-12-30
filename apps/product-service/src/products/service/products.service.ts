import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ObjectId } from 'mongodb';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { Product } from '../entity/product.entity';
import { ProductsRepository } from '../repository/products.repository';

interface ProductChanges {
  name?: string;
  description?: string;
  price?: number;
  active?: boolean;
  updatedAt: Date;
}

@Injectable()
export class ProductsService {
  constructor(private readonly repository: ProductsRepository) {}

  list(): Promise<Product[]> {
    return this.repository.findAll();
  }

  async get(id: string): Promise<Product> {
    const product = await this.repository.findById(this.parseId(id));
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  create(body: CreateProductDto): Promise<Product> {
    const now = new Date();
    return this.repository.create({
      name: this.requiredText(body.name, 'name'),
      description: this.requiredText(body.description, 'description'),
      price: this.price(body.price),
      active: true,
      createdAt: now,
      updatedAt: now,
    });
  }

  async update(id: string, body: UpdateProductDto): Promise<Product> {
    const productId = this.parseId(id);
    await this.get(id);

    const changes: ProductChanges = { updatedAt: new Date() };
    if (body.name !== undefined) changes.name = this.requiredText(body.name, 'name');
    if (body.description !== undefined) {
      changes.description = this.requiredText(body.description, 'description');
    }
    if (body.price !== undefined) changes.price = this.price(body.price);
    if (body.active !== undefined) changes.active = body.active;

    const product = await this.repository.update(productId, changes);
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async deactivate(id: string): Promise<Product> {
    const productId = this.parseId(id);
    await this.get(id);
    const product = await this.repository.update(productId, {
      active: false,
      updatedAt: new Date(),
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  private parseId(id: string): ObjectId {
    if (!ObjectId.isValid(id)) throw new BadRequestException('Invalid product id');
    return new ObjectId(id);
  }

  private requiredText(value: string | undefined, field: string): string {
    if (!value || value.trim().length === 0) {
      throw new BadRequestException(`${field} must be a non-empty string`);
    }
    return value.trim();
  }

  private price(value: number | undefined): number {
    if (value === undefined || !Number.isFinite(value) || value < 0) {
      throw new BadRequestException('price must be a non-negative number');
    }
    return value;
  }
}
