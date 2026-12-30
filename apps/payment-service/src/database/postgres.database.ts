import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';

type QueryParameter = string | number | boolean | Date | null;

@Injectable()
export class PostgresDatabase implements OnModuleInit, OnModuleDestroy {
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString:
        process.env.PAYMENT_DATABASE_URL ??
        'postgresql://ecommerce:ecommerce@localhost:5433/payments',
    });
  }

  async onModuleInit(): Promise<void> {
    await this.query('SELECT 1');
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }

  query<Row extends QueryResultRow>(
    text: string,
    parameters: QueryParameter[] = [],
  ): Promise<QueryResult<Row>> {
    return this.pool.query<Row>(text, parameters);
  }

  async transaction<Result>(work: (client: PoolClient) => Promise<Result>): Promise<Result> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
