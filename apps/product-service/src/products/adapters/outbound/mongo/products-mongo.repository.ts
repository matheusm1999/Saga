import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Collection, MongoClient, ObjectId } from 'mongodb';
import { Product } from '../../../domain/product/product';
import { ProductRepositoryPort } from '../../../domain/product/product-repository.port';
import { ProductProps } from '../../../domain/product/types';

interface ProductDocument {
  _id: ObjectId;
  name: string;
  description: string;
  price: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class ProductsMongoRepository
  extends ProductRepositoryPort
  implements OnModuleInit, OnModuleDestroy
{
  private readonly client: MongoClient;
  private collection!: Collection<ProductDocument>;

  constructor() {
    super();
    const uri = process.env.MONGODB_URI ?? 'mongodb://localhost:27017';
    this.client = new MongoClient(uri);
  }

  async onModuleInit(): Promise<void> {
    await this.client.connect();
    this.collection = this.client.db('products').collection<ProductDocument>('products');
    await this.collection.createIndex({ active: 1 });
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.close();
  }

  async findAll(): Promise<Product[]> {
    const documents = await this.collection.find({ active: true }).sort({ createdAt: -1 }).toArray();
    return documents.map((document) => this.toEntity(document));
  }

  async findById(id: string): Promise<Product | null> {
    const document = await this.collection.findOne({ _id: this.toObjectId(id) });
    return document ? this.toEntity(document) : null;
  }

  async create(product: Product): Promise<Product> {
    const document: Omit<ProductDocument, '_id'> = {
      name: product.name,
      description: product.description,
      price: product.price,
      active: product.active,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
    const result = await this.collection.insertOne(document as ProductDocument);
    const props: ProductProps = {
      id: result.insertedId.toHexString(),
      name: product.name,
      description: product.description,
      price: product.price,
      active: product.active,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
    return Product.reconstitute(props);
  }

  async update(product: Product): Promise<Product | null> {
    const objectId = this.toObjectId(product.id);
    await this.collection.updateOne(
      { _id: objectId },
      {
        $set: {
          name: product.name,
          description: product.description,
          price: product.price,
          active: product.active,
          updatedAt: product.updatedAt,
        },
      },
    );
    return this.findById(product.id);
  }

  private toObjectId(id: string): ObjectId {
    return new ObjectId(id);
  }

  private toEntity(document: ProductDocument): Product {
    const props: ProductProps = {
      id: document._id.toHexString(),
      name: document.name,
      description: document.description,
      price: document.price,
      active: document.active,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
    };
    return Product.reconstitute(props);
  }
}
