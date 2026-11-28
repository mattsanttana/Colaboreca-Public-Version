import type { Transaction } from 'sequelize';

export interface TransactionOptions {
  transaction: Transaction;
}
