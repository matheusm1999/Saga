import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ObjectId } from 'mongodb';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { Product, ProductChanges } from '../entity/product.entity';
import { ProductsRepository } from '../repository/products.repository';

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
    try {
      return this.repository.create(Product.create({
        name: body.name as string,
        description: body.description as string,
        price: body.price as number,
        active: true,
        createdAt: now,
      }, now));
    } catch (error) {
      throw this.badRequest(error);
    }
  }

  async update(id: string, body: UpdateProductDto): Promise<Product> {
    const productId = this.parseId(id);
    const product = await this.get(id);

    let updated: Product;
    try {
      updated = product.update(body);
    } catch (error) {
      throw this.badRequest(error);
    }

    const changes: ProductChanges = {
      name: updated.name,
      description: updated.description,
      price: updated.price,
      active: updated.active,
    };
    const result = await this.repository.update(productId, changes, updated.updatedAt);
    if (!result) throw new NotFoundException('Product not found');
    return result;
  }

  async deactivate(id: string): Promise<Product> {
    const productId = this.parseId(id);
    const product = await this.get(id);
    const updated = product.deactivate();
    const result = await this.repository.update(productId, { active: false }, updated.updatedAt);
    if (!result) throw new NotFoundException('Product not found');
    return result;
  }

  private parseId(id: string): ObjectId {
    if (!ObjectId.isValid(id)) throw new BadRequestException('Invalid product id');
    return new ObjectId(id);
  }

  private badRequest(error: unknown): BadRequestException {
    return new BadRequestException(error instanceof Error ? error.message : 'Invalid product');
  }
}
