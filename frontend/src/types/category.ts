import { TransactionType } from './transaction.ts';

export interface Category {
  id: number;
  name: string;
  type: TransactionType;
  displayOrder: number;
}
