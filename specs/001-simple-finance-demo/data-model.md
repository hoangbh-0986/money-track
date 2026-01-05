# Data Model: Simple Personal Finance Tracker Demo

**Phase 1 Output** — Entity definitions, relationships, database schema, and migrations.

## Entity Relationship Diagram

```
┌─────────────────┐         ┌──────────────────────┐
│   Category      │         │    Transaction       │
├─────────────────┤         ├──────────────────────┤
│ id (PK)         │<────────│ id (PK)              │
│ name            │    1    │ type (enum)          │
│ type (enum)     │    :    │ amount (decimal)     │
│ display_order   │    N    │ transaction_date     │
└─────────────────┘         │ category_id (FK)     │
                            │ notes (text, null)   │
                            │ created_at           │
                            │ updated_at           │
                            │ deleted_at (null)    │
                            └──────────────────────┘

                            ┌──────────────────────┐
                            │ DashboardSummary     │
                            │ (Computed View)      │
                            ├──────────────────────┤
                            │ total_income         │
                            │ total_expenses       │
                            │ balance              │
                            │ period_start         │
                            │ period_end           │
                            └──────────────────────┘
```

**Relationship**: Transaction N:1 Category (many transactions belong to one category)

## Entity Definitions

### Category Entity

**Purpose**: Classifies transactions as income or expense types. Seeded at initialization, read-only.

**Attributes**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO INCREMENT | Unique identifier |
| `name` | VARCHAR(100) | NOT NULL, UNIQUE | Category name (e.g., "Salary", "Food") |
| `type` | ENUM('income', 'expense') | NOT NULL | Whether category is for income or expenses |
| `display_order` | INTEGER | NOT NULL, DEFAULT 0 | Sort order for UI display |

**Indexes**:
- Primary key on `id` (automatic)
- Unique index on `name`
- Index on `type` for filtering categories by type

**Validation Rules**:
- Name must be 1-100 characters
- Type must be exactly 'income' or 'expense'
- Display order used for consistent UI ordering

**Sample Data**:

| id | name | type | display_order |
|----|------|------|---------------|
| 1 | Salary | income | 1 |
| 2 | Freelance | income | 2 |
| 3 | Investment | income | 3 |
| 4 | Other Income | income | 99 |
| 5 | Food | expense | 1 |
| 6 | Housing | expense | 2 |
| 7 | Transportation | expense | 3 |
| 8 | Entertainment | expense | 4 |
| 9 | Utilities | expense | 5 |
| 10 | Healthcare | expense | 6 |
| 11 | Other Expense | expense | 99 |

---

### Transaction Entity

**Purpose**: Records a single financial transaction (income or expense) with amount, date, category, and optional notes.

**Attributes**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO INCREMENT | Unique identifier |
| `type` | ENUM('income', 'expense') | NOT NULL | Transaction type |
| `amount` | DECIMAL(15,2) | NOT NULL, CHECK (amount > 0) | Transaction amount (positive) |
| `transaction_date` | DATE | NOT NULL | Date of transaction (no time component) |
| `category_id` | INTEGER | NOT NULL, FOREIGN KEY → categories.id | Reference to category |
| `notes` | TEXT | NULLABLE | Optional user notes/description |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| `updated_at` | TIMESTAMPTZ | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Last update timestamp |
| `deleted_at` | TIMESTAMPTZ | NULLABLE | Soft delete timestamp (NULL = not deleted) |

**Indexes**:
- Primary key on `id` (automatic)
- Index on `transaction_date` for date range queries
- Index on `category_id` for category filtering and foreign key performance
- Index on `deleted_at` for soft delete filtering
- Composite index on `(transaction_date, type)` for dashboard queries

**Validation Rules**:
- Amount must be positive (> 0), maximum 15 digits with 2 decimal places
- Transaction date must be valid calendar date
- Category type must match transaction type (enforced at application level)
- Notes limited to 2000 characters (application-level validation)

**Foreign Key Constraints**:
```sql
FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
```
- ON DELETE RESTRICT: Cannot delete category if transactions reference it (protect data integrity)

**Sample Data**:

| id | type | amount | transaction_date | category_id | notes | created_at | updated_at | deleted_at |
|----|------|--------|------------------|-------------|-------|------------|------------|------------|
| 1 | income | 3000.00 | 2026-01-01 | 1 | Monthly salary | 2026-01-01 10:00 | 2026-01-01 10:00 | NULL |
| 2 | expense | 45.50 | 2026-01-02 | 5 | Grocery shopping | 2026-01-02 14:30 | 2026-01-02 14:30 | NULL |
| 3 | expense | 1200.00 | 2026-01-01 | 6 | Rent payment | 2026-01-01 09:00 | 2026-01-01 09:00 | NULL |

---

### DashboardSummary (Computed, Not Stored)

**Purpose**: Aggregated financial metrics for a time period. Calculated on-demand from Transaction data.

**Attributes** (returned by API, not database table):

| Field | Type | Description |
|-------|------|-------------|
| `total_income` | DECIMAL(15,2) | SUM of all income transactions in period |
| `total_expenses` | DECIMAL(15,2) | SUM of all expense transactions in period |
| `balance` | DECIMAL(15,2) | total_income - total_expenses |
| `period_start` | DATE | Start date of reporting period |
| `period_end` | DATE | End date of reporting period |
| `transaction_count` | INTEGER | Total number of transactions in period |

**Calculation Query** (pseudo-SQL):
```sql
SELECT 
  COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
  COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses,
  COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END), 0) AS balance,
  COUNT(*) AS transaction_count
FROM transactions
WHERE transaction_date >= $period_start
  AND transaction_date <= $period_end
  AND deleted_at IS NULL;
```

---

## Database Schema (PostgreSQL)

### Migration 001: Initial Schema

**Filename**: `001_initial_schema.ts`

**Up Migration**:
```sql
-- Create enum types
CREATE TYPE transaction_type AS ENUM ('income', 'expense');

-- Create categories table
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  type transaction_type NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0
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

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

**Down Migration**:
```sql
DROP TRIGGER IF EXISTS update_transactions_updated_at ON transactions;
DROP FUNCTION IF EXISTS update_updated_at_column();
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS categories;
DROP TYPE IF EXISTS transaction_type;
```

---

### Seed Data: Categories

**Filename**: `database/seeds/categories.sql`

```sql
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
```

---

## TypeScript Entity Definitions (MikroORM)

### Category.entity.ts

```typescript
import { Entity, PrimaryKey, Property, Enum, Collection, OneToMany } from '@mikro-orm/core';
import { Transaction } from './Transaction.entity';

export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense'
}

@Entity({ tableName: 'categories' })
export class Category {
  @PrimaryKey()
  id!: number;

  @Property({ length: 100, unique: true })
  name!: string;

  @Enum(() => TransactionType)
  type!: TransactionType;

  @Property({ default: 0 })
  displayOrder!: number;

  @OneToMany(() => Transaction, transaction => transaction.category)
  transactions = new Collection<Transaction>(this);
}
```

### Transaction.entity.ts

```typescript
import { Entity, PrimaryKey, Property, Enum, ManyToOne, DecimalType } from '@mikro-orm/core';
import { Category, TransactionType } from './Category.entity';

@Entity({ tableName: 'transactions' })
export class Transaction {
  @PrimaryKey()
  id!: number;

  @Enum(() => TransactionType)
  type!: TransactionType;

  @Property({ type: DecimalType, precision: 15, scale: 2 })
  amount!: string; // Stored as string to maintain decimal precision

  @Property({ type: 'date' })
  transactionDate!: Date;

  @ManyToOne(() => Category)
  category!: Category;

  @Property({ type: 'text', nullable: true })
  notes?: string;

  @Property({ onCreate: () => new Date() })
  createdAt!: Date;

  @Property({ onCreate: () => new Date(), onUpdate: () => new Date() })
  updatedAt!: Date;

  @Property({ nullable: true })
  deletedAt?: Date;
}
```

---

## Data Validation Rules

### Transaction Creation Validation

**Server-side validation** (enforced in Express middleware):

```typescript
const createTransactionValidation = [
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('amount')
    .isDecimal({ decimal_digits: '0,2' })
    .custom(value => parseFloat(value) > 0)
    .withMessage('Amount must be a positive decimal with up to 2 decimal places'),
  body('transactionDate')
    .isISO8601()
    .withMessage('Date must be in YYYY-MM-DD format'),
  body('categoryId')
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),
  body('notes')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('Notes must be 2000 characters or less')
];
```

**Business logic validation**:
- Category type must match transaction type (e.g., cannot use "Food" category for income)
- Category must exist in database
- Future dates allowed (for planned transactions)

---

## Query Patterns

### Get Transactions with Filters

```typescript
async findTransactions(filters: TransactionFilters) {
  const qb = this.em.createQueryBuilder(Transaction, 't');
  
  qb.leftJoinAndSelect('t.category', 'c')
    .where({ deletedAt: null });

  if (filters.type) {
    qb.andWhere({ type: filters.type });
  }

  if (filters.categoryId) {
    qb.andWhere({ category: filters.categoryId });
  }

  if (filters.startDate && filters.endDate) {
    qb.andWhere({ transactionDate: { $gte: filters.startDate, $lte: filters.endDate } });
  }

  if (filters.search) {
    qb.andWhere({ notes: { $ilike: `%${filters.search}%` } });
  }

  qb.orderBy({ transactionDate: 'DESC', createdAt: 'DESC' });
  qb.limit(filters.limit || 100);
  qb.offset(filters.offset || 0);

  return qb.getResultList();
}
```

### Calculate Dashboard Summary

```typescript
async getDashboardSummary(startDate: Date, endDate: Date) {
  const result = await this.em.createQueryBuilder(Transaction)
    .select([
      'SUM(CASE WHEN type = \'income\' THEN amount ELSE 0 END) as total_income',
      'SUM(CASE WHEN type = \'expense\' THEN amount ELSE 0 END) as total_expenses',
      'COUNT(*) as transaction_count'
    ])
    .where({
      transactionDate: { $gte: startDate, $lte: endDate },
      deletedAt: null
    })
    .execute('get');

  return {
    totalIncome: result.total_income || '0.00',
    totalExpenses: result.total_expenses || '0.00',
    balance: (parseFloat(result.total_income || '0') - parseFloat(result.total_expenses || '0')).toFixed(2),
    periodStart: startDate,
    periodEnd: endDate,
    transactionCount: parseInt(result.transaction_count, 10)
  };
}
```

---

## Data Integrity Constraints Summary

| Constraint | Type | Purpose |
|------------|------|---------|
| `amount > 0` | CHECK | Prevent zero or negative amounts |
| `category_id → categories.id` | FOREIGN KEY | Enforce referential integrity |
| `ON DELETE RESTRICT` | FK Rule | Prevent category deletion with existing transactions |
| `deleted_at IS NULL` | Query Filter | Implement soft delete pattern |
| `updated_at trigger` | Database Trigger | Auto-update timestamp on row changes |
| `name UNIQUE` | Category | Prevent duplicate category names |

---

**Data Model Phase Complete** — All entities defined with validation rules, indexes, and sample data.