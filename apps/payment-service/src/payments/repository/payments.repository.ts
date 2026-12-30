import { Injectable, OnModuleInit } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { PostgresDatabase } from "../../database/postgres.database";
import { PaymentStatus } from "../entity/enums/payment-status.enum";
import { Payment } from "../entity/payment.entity";

interface PaymentRow {
  id: string;
  order_id: string;
  amount: number;
  status: PaymentStatus;
  created_at: Date;
  updated_at: Date;
}

@Injectable()
export class PaymentsRepository implements OnModuleInit {
  constructor(private readonly database: PostgresDatabase) {}

  async onModuleInit(): Promise<void> {
    await this.database.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id UUID PRIMARY KEY,
        order_id UUID NOT NULL,
        amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
        status VARCHAR(20) NOT NULL CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
        created_at TIMESTAMPTZ NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL
      )
    `);
    await this.database.query(
      "CREATE INDEX IF NOT EXISTS payments_order_id_idx ON payments (order_id)",
    );
  }

  async findById(id: string): Promise<Payment | null> {
    const { rows } = await this.database.query<PaymentRow>(
      `SELECT id, order_id, amount::float8, status, created_at, updated_at
       FROM payments WHERE id = $1`,
      [id],
    );
    return rows[0] ? this.toEntity(rows[0]) : null;
  }

  async findAll(): Promise<Payment[]> {
    const { rows } = await this.database.query<PaymentRow>(
      `SELECT id, order_id, amount, status, created_at, updated_at FROM payments`,
    );
    return rows.map(this.toEntity);
  }

  async create(
    payment: Pick<
      Payment,
      "orderId" | "amount" | "status" | "createdAt" | "updatedAt"
    >,
  ): Promise<Payment> {
    const id = randomUUID();
    await this.database.query(
      `INSERT INTO payments (id, order_id, amount, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        id,
        payment.orderId,
        payment.amount.toFixed(2),
        payment.status,
        payment.createdAt,
        payment.updatedAt,
      ],
    );
    return new Payment(
      id,
      payment.orderId,
      payment.amount,
      payment.status,
      payment.createdAt,
      payment.updatedAt,
    );
  }

  private toEntity(row: PaymentRow): Payment {
    return new Payment(
      row.id,
      row.order_id,
      Number(row.amount),
      row.status,
      row.created_at,
      row.updated_at,
    );
  }
}
