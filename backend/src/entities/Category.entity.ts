import { Entity, PrimaryKey, Property, Enum, Collection, OneToMany } from '@mikro-orm/core';
import { Transaction } from './Transaction.entity.js';
import { TransactionType } from './TransactionType.js';

@Entity({ tableName: 'categories' })
export class Category {
  @PrimaryKey()
  id!: number;

  @Property({ length: 100, unique: true })
  name!: string;

  @Enum(() => TransactionType)
  type!: TransactionType;

  @Property({ default: 0, fieldName: 'display_order' })
  displayOrder!: number;

  @OneToMany(() => Transaction, (transaction) => transaction.category)
  transactions = new Collection<Transaction>(this);
}
