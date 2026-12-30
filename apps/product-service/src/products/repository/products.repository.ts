import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Collection, MongoClient, ObjectId } from 'mongodb';
import { Product, ProductChanges } from '../entity/product.entity';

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
export class ProductsRepository implements OnModuleInit, OnModuleDestroy {
  private readonly client: MongoClient;
  private collection!: Collection<ProductDocument>;

  constructor() {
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

  async findById(id: ObjectId): Promise<Product | null> {
    const document = await this.collection.findOne({ _id: id });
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
    return new Product(
      result.insertedId.toHexString(),
      product.name,
      product.description,
      product.price,
      product.active,
      product.createdAt,
      product.updatedAt,
    );
  }

  async update(id: ObjectId, changes: ProductChanges, updatedAt: Date): Promise<Product | null> {
    await this.collection.updateOne({ _id: id }, { $set: { ...changes, updatedAt } });
    return this.findById(id);
  }

  private toEntity(document: ProductDocument): Product {
    return new Product(
      document._id.toHexString(),
      document.name,
      document.description,
      document.price,
      document.active,
      document.createdAt,
      document.updatedAt,
    );
  }
}
