import { Entity, PrimaryKey, Property, Enum, ManyToOne, DecimalType } from '@mikro-orm/core';
import { Category } from './Category.entity.js';
import { TransactionType } from './TransactionType.js';

@Entity({ tableName: 'transactions' })
export class Transaction {
  @PrimaryKey()
  id!: number;

  @Enum(() => TransactionType)
  type!: TransactionType;

  @Property({ type: DecimalType, precision: 15, scale: 2 })
  amount!: string; // Stored as string to maintain decimal precision

  @Property({ type: 'date', fieldName: 'transaction_date' })
  transactionDate!: Date;

  @ManyToOne(() => Category, { fieldName: 'category_id' })
  category!: Category;

  @Property({ type: 'text', nullable: true })
  notes?: string;

  @Property({ onCreate: () => new Date(), fieldName: 'created_at' })
  createdAt!: Date;

  @Property({
    onCreate: () => new Date(),
    onUpdate: () => new Date(),
    fieldName: 'updated_at',
  })
  updatedAt!: Date;

  @Property({ nullable: true, fieldName: 'deleted_at' })
  deletedAt?: Date;
}
