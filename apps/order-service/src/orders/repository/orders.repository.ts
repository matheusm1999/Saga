import { Injectable, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PostgresDatabase } from '../../database/postgres.database';
import { OrderItem } from '../entity/order-item.entity';
import { Order } from '../entity/order.entity';
import { OrderStatus } from '../entity/enums/order-status.enum';

interface OrderWithItemRow {
  id: string;
  customer_id: string;
  status: OrderStatus;
  total: number;
  created_at: Date;
  updated_at: Date;
  item_id: string | null;
  product_id: string | null;
  quantity: number | null;
  unit_price: number | null;
}

@Injectable()
export class OrdersRepository implements OnModuleInit {
  constructor(private readonly database: PostgresDatabase) {}

  async onModuleInit(): Promise<void> {
    await this.database.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id UUID PRIMARY KEY,
        customer_id VARCHAR(255) NOT NULL,
        status VARCHAR(20) NOT NULL CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELED')),
        total NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
        created_at TIMESTAMPTZ NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL
      )
    `);

    await this.database.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id UUID PRIMARY KEY,
        order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id VARCHAR(255) NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0)
      )
    `);
  }

  async findAll(): Promise<Order[]> {
    const { rows } = await this.database.query<OrderWithItemRow>(
      `${this.ordersWithItemsQuery()} ORDER BY o.created_at DESC, oi.id`,
    );
    return this.mapRows(rows);
  }

  async findById(id: string): Promise<Order | null> {
    const { rows } = await this.database.query<OrderWithItemRow>(
      `${this.ordersWithItemsQuery()} WHERE o.id = $1`,
      [id],
    );
    return this.mapRows(rows)[0] ?? null;
  }

  async create(
    order: Pick<Order, 'customerId' | 'total' | 'createdAt' | 'updatedAt'>,
    items: Omit<OrderItem, 'id'>[],
  ): Promise<Order> {
    const id = randomUUID();
    const itemsWithIds = items.map((item) => new OrderItem(randomUUID(), item.productId, item.quantity, item.unitPrice));

    await this.database.transaction(async (client) => {
      await client.query(
        `INSERT INTO orders (id, customer_id, status, total, created_at, updated_at)
         VALUES ($1, $2, 'PENDING', $3, $4, $5)`,
        [id, order.customerId, order.total.toFixed(2), order.createdAt, order.updatedAt],
      );

      for (const item of itemsWithIds) {
        await client.query(
          `INSERT INTO order_items (id, order_id, product_id, quantity, unit_price)
           VALUES ($1, $2, $3, $4, $5)`,
          [item.id, id, item.productId, item.quantity, item.unitPrice.toFixed(2)],
        );
      }
    });

    return new Order(
      id,
      order.customerId,
      OrderStatus.PENDING,
      order.total,
      itemsWithIds,
      order.createdAt,
      order.updatedAt,
    );
  }

  async updateStatus(id: string, status: OrderStatus, updatedAt: Date): Promise<Order | null> {
    await this.database.query(
      'UPDATE orders SET status = $1, updated_at = $2 WHERE id = $3',
      [status, updatedAt, id],
    );
    return this.findById(id);
  }

  private ordersWithItemsQuery(): string {
    return `
      SELECT
        o.id,
        o.customer_id,
        o.status,
        o.total::float8,
        o.created_at,
        o.updated_at,
        oi.id AS item_id,
        oi.product_id,
        oi.quantity,
        oi.unit_price::float8
      FROM orders o
      LEFT JOIN order_items oi ON oi.order_id = o.id
    `;
  }

  private mapRows(rows: OrderWithItemRow[]): Order[] {
    const orders = new Map<string, Order>();

    for (const row of rows) {
      let order = orders.get(row.id);
      if (!order) {
        order = new Order(
          row.id,
          row.customer_id,
          row.status,
          Number(row.total),
          [],
          row.created_at,
          row.updated_at,
        );
        orders.set(row.id, order);
      }

      if (row.item_id !== null && row.product_id !== null && row.quantity !== null) {
        order.items.push(
          new OrderItem(row.item_id, row.product_id, row.quantity, Number(row.unit_price)),
        );
      }
    }

    return [...orders.values()];
  }
}
