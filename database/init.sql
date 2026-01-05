-- Create enum type
CREATE TYPE transaction_type AS ENUM ('income', 'expense');

-- Create categories table
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  type transaction_type NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create transactions table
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

-- Create indexes
CREATE INDEX idx_transactions_date ON transactions(transaction_date);
CREATE INDEX idx_transactions_category ON transactions(category_id);
CREATE INDEX idx_transactions_deleted ON transactions(deleted_at);
CREATE INDEX idx_transactions_date_type ON transactions(transaction_date, type);
CREATE INDEX idx_categories_type ON categories(type);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_transactions_updated_at 
BEFORE UPDATE ON transactions
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at 
BEFORE UPDATE ON categories
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

-- Seed categories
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
