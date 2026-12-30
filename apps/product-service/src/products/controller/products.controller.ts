import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { CreateProductDto } from '../dto/create-product.dto';
import { ProductResponseDto } from '../dto/product-response.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { ProductsService } from '../service/products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  async list() {
    return (await this.products.list()).map(ProductResponseDto.from);
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return ProductResponseDto.from(await this.products.get(id));
  }

  @Post()
  async create(@Body() body: CreateProductDto) {
    return ProductResponseDto.from(await this.products.create(body));
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() body: UpdateProductDto) {
    return ProductResponseDto.from(await this.products.update(id, body));
  }

  @Delete(':id')
  async deactivate(@Param('id') id: string) {
    return ProductResponseDto.from(await this.products.deactivate(id));
  }
}
