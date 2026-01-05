import { pool } from '../server.js';

export interface Category {
  id: number;
  name: string;
  type: 'income' | 'expense';
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export class CategoryService {
  async findAll(type?: 'income' | 'expense'): Promise<Category[]> {
    let query = `
      SELECT id, name, type, display_order,
             created_at, updated_at
      FROM categories
    `;

    const params: any[] = [];

    if (type) {
      query += ' WHERE type = $1';
      params.push(type);
    }

    query += ' ORDER BY display_order ASC, name ASC';

    const result = await pool.query(query, params);
    
    // Map snake_case to camelCase
    return result.rows.map(row => ({
      id: row.id,
      name: row.name,
      type: row.type,
      displayOrder: row.display_order,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async findOne(id: string): Promise<Category | null> {
    const result = await pool.query(
      `SELECT id, name, type, display_order,
              created_at, updated_at
       FROM categories
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) return null;
    
    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      type: row.type,
      displayOrder: row.display_order,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
