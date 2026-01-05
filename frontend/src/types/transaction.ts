export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number; // Backend returns number, not string
  transactionDate: string; // ISO 8601 format (YYYY-MM-DD)
  categoryId: number;
  category?: {
    id: number;
    name: string;
    type: TransactionType;
  };
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionCreateRequest {
  type: TransactionType;
  amount: string;
  transactionDate: string;
  categoryId: number;
  notes?: string;
}
