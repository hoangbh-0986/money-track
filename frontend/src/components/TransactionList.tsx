import React from 'react';
import { Transaction } from '../types/transaction.ts';
import { formatAmount, formatDate } from '../utils/format.ts';

interface TransactionListProps {
  transactions: Transaction[];
}

export function TransactionList({ transactions }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
        <p>No transactions yet. Add your first transaction above!</p>
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
            <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>Type</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>Category</th>
            <th style={{ padding: '12px', textAlign: 'right' }}>Amount</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>Notes</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => (
            <tr
              key={transaction.id}
              style={{ borderBottom: '1px solid #eee' }}
            >
              <td style={{ padding: '12px' }}>{formatDate(transaction.transactionDate)}</td>
              <td style={{ padding: '12px' }}>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    backgroundColor:
                      transaction.type === 'income' ? '#d4edda' : '#f8d7da',
                    color: transaction.type === 'income' ? '#155724' : '#721c24',
                  }}
                >
                  {transaction.type === 'income' ? '↑ Income' : '↓ Expense'}
                </span>
              </td>
              <td style={{ padding: '12px' }}>{transaction.category?.name || 'Unknown'}</td>
              <td
                style={{
                  padding: '12px',
                  textAlign: 'right',
                  fontWeight: 'bold',
                  color: transaction.type === 'income' ? '#28a745' : '#dc3545',
                }}
              >
                ${formatAmount(transaction.amount)}
              </td>
              <td style={{ padding: '12px', color: '#666', fontSize: '14px' }}>
                {transaction.notes || '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
