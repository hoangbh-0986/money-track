import { pool } from '../server.js';

export interface Transaction {
  id: number;
  type: 'income' | 'expense';
  amount: number;
  transactionDate: Date;
  categoryId: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface CreateTransactionDTO {
  type: 'income' | 'expense';
  amount: number;
  transactionDate: Date;
  categoryId: number;
  notes?: string;
}

export interface TransactionWithCategory extends Transaction {
  category: {
    id: number;
    name: string;
    type: 'income' | 'expense';
  };
}

export class TransactionService {
  async create(data: CreateTransactionDTO): Promise<Transaction> {
    // Validate amount
    if (data.amount <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    // Validate category type matches transaction type
    const categoryResult = await pool.query(
      'SELECT id, type FROM categories WHERE id = $1',
      [data.categoryId]
    );

    if (categoryResult.rows.length === 0) {
      throw new Error('Category not found');
    }

    if (categoryResult.rows[0].type !== data.type) {
      throw new Error('Category type does not match transaction type');
    }

    // Insert transaction
    const result = await pool.query(
      `INSERT INTO transactions (type, amount, transaction_date, category_id, notes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, type, amount, transaction_date, 
                 category_id, notes, created_at, updated_at, deleted_at`,
      [data.type, data.amount, data.transactionDate, data.categoryId, data.notes || null]
    );

    const row = result.rows[0];
    return {
      id: row.id,
      type: row.type,
      amount: parseFloat(row.amount),
      transactionDate: row.transaction_date,
      categoryId: row.category_id,
      notes: row.notes,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deletedAt: row.deleted_at,
    };
  }

  async findAll(filters?: {
    type?: 'income' | 'expense';
    categoryId?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<TransactionWithCategory[]> {
    let query = `
      SELECT 
        t.id, t.type, t.amount, t.transaction_date,
        t.category_id, t.notes, 
        t.created_at, t.updated_at, t.deleted_at,
        c.id as category_id, c.name as category_name, c.type as category_type
      FROM transactions t
      INNER JOIN categories c ON t.category_id = c.id
      WHERE t.deleted_at IS NULL
    `;

    const params: any[] = [];
    let paramIndex = 1;

    if (filters?.type) {
      query += ` AND t.type = $${paramIndex}`;
      params.push(filters.type);
      paramIndex++;
    }

    if (filters?.categoryId) {
      query += ` AND t.category_id = $${paramIndex}`;
      params.push(filters.categoryId);
      paramIndex++;
    }

    if (filters?.startDate) {
      query += ` AND t.transaction_date >= $${paramIndex}`;
      params.push(filters.startDate);
      paramIndex++;
    }

    if (filters?.endDate) {
      query += ` AND t.transaction_date <= $${paramIndex}`;
      params.push(filters.endDate);
      paramIndex++;
    }

    query += ' ORDER BY t.transaction_date DESC, t.created_at DESC';

    const result = await pool.query(query, params);

    // Transform flat rows to nested structure
    return result.rows.map((row) => ({
      id: row.id,
      type: row.type,
      amount: parseFloat(row.amount),
      transactionDate: row.transaction_date,
      categoryId: row.category_id,
      notes: row.notes,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deletedAt: row.deleted_at,
      category: {
        id: row.category_id,
        name: row.category_name,
        type: row.category_type,
      },
    }));
  }
}
