import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ObjectId } from 'mongodb';
import { CreateProductUseCase } from '../use-cases/product/create-product.use-case';
import { DeactivateProductUseCase } from '../use-cases/product/deactivate-product.use-case';
import { GetProductUseCase, ProductNotFoundError } from '../use-cases/product/get-product.use-case';
import { ListProductsUseCase } from '../use-cases/product/list-products.use-case';
import { UpdateProductUseCase } from '../use-cases/product/update-product.use-case';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { Product } from '../domain/product/product';

@Injectable()
export class ProductsService {
  constructor(
    private readonly listProducts: ListProductsUseCase,
    private readonly getProduct: GetProductUseCase,
    private readonly createProduct: CreateProductUseCase,
    private readonly updateProduct: UpdateProductUseCase,
    private readonly deactivateProduct: DeactivateProductUseCase,
  ) {}

  list(): Promise<Product[]> {
    return this.listProducts.execute();
  }

  async get(id: string): Promise<Product> {
    const productId = this.parseId(id);
    try {
      return await this.getProduct.execute({ productId: productId.toHexString() });
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  async create(body: CreateProductDto): Promise<Product> {
    try {
      return await this.createProduct.execute({
        name: body.name as string,
        description: body.description as string,
        price: body.price as number,
      });
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  async update(id: string, body: UpdateProductDto): Promise<Product> {
    const productId = this.parseId(id);
    try {
      return await this.updateProduct.execute({
        productId: productId.toHexString(),
        changes: body,
      });
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  async deactivate(id: string): Promise<Product> {
    const productId = this.parseId(id);
    try {
      return await this.deactivateProduct.execute({ productId: productId.toHexString() });
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  private parseId(id: string): ObjectId {
    if (!ObjectId.isValid(id)) throw new BadRequestException('Invalid product id');
    return new ObjectId(id);
  }

  private toHttpError(error: unknown): Error {
    if (error instanceof ProductNotFoundError) {
      return new NotFoundException(error.message);
    }
    if (error instanceof Error) {
      return new BadRequestException(error.message);
    }
    return new BadRequestException('Invalid product');
  }
}
