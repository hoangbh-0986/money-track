import React, { useState, useEffect } from 'react';
import { TransactionForm } from '../components/TransactionForm.tsx';
import { TransactionList } from '../components/TransactionList.tsx';
import { transactionService } from '../services/transactionService.ts';
import { Transaction, TransactionCreateRequest } from '../types/transaction.ts';

export function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const data = await transactionService.fetchAll();
      
      // Map the transactions to include category name
      const mappedData = data.map((t: any) => ({
        ...t,
        categoryName: t.category?.name || 'Unknown',
      }));
      
      setTransactions(mappedData);
      setError(null);
    } catch (err) {
      setError('Failed to load transactions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTransaction = async (data: TransactionCreateRequest) => {
    await transactionService.create(data);
    setSuccessMessage('Transaction created successfully!');
    setTimeout(() => setSuccessMessage(null), 3000);
    await loadTransactions();
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <h1>Transactions</h1>

      {successMessage && (
        <div
          style={{
            padding: '10px',
            marginBottom: '20px',
            backgroundColor: '#d4edda',
            color: '#155724',
            borderRadius: '4px',
            border: '1px solid #c3e6cb',
          }}
        >
          {successMessage}
        </div>
      )}

      {error && (
        <div
          style={{
            padding: '10px',
            marginBottom: '20px',
            backgroundColor: '#f8d7da',
            color: '#721c24',
            borderRadius: '4px',
            border: '1px solid #f5c6cb',
          }}
        >
          {error}
        </div>
      )}

      <TransactionForm onSubmit={handleCreateTransaction} />

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <p>Loading transactions...</p>
        </div>
      ) : (
        <>
          <h2>Transaction History ({transactions.length})</h2>
          <TransactionList transactions={transactions} />
        </>
      )}
    </div>
  );
}
