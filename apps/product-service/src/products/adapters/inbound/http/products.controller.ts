import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ObjectId } from 'mongodb';
import { CreateProductUseCase } from '../../../use-cases/product/create-product.use-case';
import { DeactivateProductUseCase } from '../../../use-cases/product/deactivate-product.use-case';
import {
  GetProductUseCase,
  ProductNotFoundError,
} from '../../../use-cases/product/get-product.use-case';
import { ListProductsUseCase } from '../../../use-cases/product/list-products.use-case';
import { UpdateProductUseCase } from '../../../use-cases/product/update-product.use-case';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Controller('products')
export class ProductsHttpAdapter {
  constructor(
    private readonly listProducts: ListProductsUseCase,
    private readonly getProduct: GetProductUseCase,
    private readonly createProduct: CreateProductUseCase,
    private readonly updateProduct: UpdateProductUseCase,
    private readonly deactivateProduct: DeactivateProductUseCase,
  ) {}

  @Get()
  async list() {
    return (await this.listProducts.execute()).map(ProductResponseDto.from);
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    try {
      return ProductResponseDto.from(
        await this.getProduct.execute({ productId: this.parseId(id) }),
      );
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  @Post()
  async create(@Body() body: CreateProductDto) {
    try {
      const product = await this.createProduct.execute({
        name: body.name as string,
        description: body.description as string,
        price: body.price as number,
      });
      return ProductResponseDto.from(product);
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() body: UpdateProductDto) {
    try {
      const product = await this.updateProduct.execute({
        productId: this.parseId(id),
        changes: body,
      });
      return ProductResponseDto.from(product);
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  @Delete(':id')
  async deactivate(@Param('id') id: string) {
    try {
      const product = await this.deactivateProduct.execute({
        productId: this.parseId(id),
      });
      return ProductResponseDto.from(product);
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  private parseId(id: string): string {
    if (!ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid product id');
    }
    return new ObjectId(id).toHexString();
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
