import { Migration } from '@mikro-orm/migrations';
export class Migration20260105000000_InitialSchema extends Migration {
    async up() {
        // Create enum type
        this.addSql(`
      CREATE TYPE transaction_type AS ENUM ('income', 'expense');
    `);
        // Create categories table
        this.addSql(`
      CREATE TABLE categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        type transaction_type NOT NULL,
        display_order INTEGER NOT NULL DEFAULT 0
      );
    `);
        // Create transactions table
        this.addSql(`
      CREATE TABLE transactions (
        id SERIAL PRIMARY KEY,
        type transaction_type NOT NULL,
        amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
        transaction_date DATE NOT NULL,
        category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
        notes TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMPTZ
      );
    `);
        // Create indexes
        this.addSql(`
      CREATE INDEX idx_transactions_date ON transactions(transaction_date);
    `);
        this.addSql(`
      CREATE INDEX idx_transactions_category ON transactions(category_id);
    `);
        this.addSql(`
      CREATE INDEX idx_transactions_deleted ON transactions(deleted_at);
    `);
        this.addSql(`
      CREATE INDEX idx_transactions_date_type ON transactions(transaction_date, type);
    `);
        this.addSql(`
      CREATE INDEX idx_categories_type ON categories(type);
    `);
        // Create trigger for updated_at
        this.addSql(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);
        this.addSql(`
      CREATE TRIGGER update_transactions_updated_at 
      BEFORE UPDATE ON transactions
      FOR EACH ROW 
      EXECUTE FUNCTION update_updated_at_column();
    `);
        // Seed categories
        this.addSql(`
      INSERT INTO categories (name, type, display_order) VALUES
        ('Salary', 'income', 1),
        ('Freelance', 'income', 2),
        ('Investment', 'income', 3),
        ('Gift', 'income', 4),
        ('Other Income', 'income', 99),
        ('Food', 'expense', 1),
        ('Housing', 'expense', 2),
        ('Transportation', 'expense', 3),
        ('Entertainment', 'expense', 4),
        ('Utilities', 'expense', 5),
        ('Healthcare', 'expense', 6),
        ('Shopping', 'expense', 7),
        ('Education', 'expense', 8),
        ('Insurance', 'expense', 9),
        ('Other Expense', 'expense', 99);
    `);
    }
    async down() {
        this.addSql(`DROP TRIGGER IF EXISTS update_transactions_updated_at ON transactions;`);
        this.addSql(`DROP FUNCTION IF EXISTS update_updated_at_column();`);
        this.addSql(`DROP TABLE IF EXISTS transactions;`);
        this.addSql(`DROP TABLE IF EXISTS categories;`);
        this.addSql(`DROP TYPE IF EXISTS transaction_type;`);
    }
}
//# sourceMappingURL=Migration20260105000000_InitialSchema.js.map