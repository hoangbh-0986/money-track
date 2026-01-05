import React, { useState, useEffect } from 'react';
import { Category } from '../types/category.ts';
import { TransactionType, TransactionCreateRequest } from '../types/transaction.ts';
import { categoryService } from '../services/categoryService.ts';
import { getTodayDate } from '../utils/format.ts';

interface TransactionFormProps {
  onSubmit: (transaction: TransactionCreateRequest) => Promise<void>;
}

export function TransactionForm({ onSubmit }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [amount, setAmount] = useState('');
  const [transactionDate, setTransactionDate] = useState(getTodayDate());
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [notes, setNotes] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await categoryService.fetchAll();
      setCategories(data);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const filteredCategories = categories.filter((cat) => cat.type === type);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!amount || parseFloat(amount) <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    if (!categoryId) {
      setError('Please select a category');
      return;
    }

    if (!transactionDate) {
      setError('Please select a date');
      return;
    }

    setLoading(true);

    try {
      await onSubmit({
        type,
        amount,
        transactionDate,
        categoryId: categoryId as number,
        notes: notes || undefined,
      });

      // Reset form
      setAmount('');
      setNotes('');
      setTransactionDate(getTodayDate());
      setCategoryId('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
      <h2>Add Transaction</h2>

      {error && (
        <div style={{ color: 'red', marginBottom: '10px', padding: '10px', background: '#fee', borderRadius: '4px' }}>
          {error}
        </div>
      )}

      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
          Type:
        </label>
        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value as TransactionType);
            setCategoryId(''); // Reset category when type changes
          }}
          style={{ width: '100%', padding: '8px', fontSize: '14px' }}
        >
          <option value={TransactionType.INCOME}>Income</option>
          <option value={TransactionType.EXPENSE}>Expense</option>
        </select>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
          Amount:
        </label>
        <input
          type="number"
          step="0.01"
          min="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          required
          style={{ width: '100%', padding: '8px', fontSize: '14px' }}
        />
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
          Date:
        </label>
        <input
          type="date"
          value={transactionDate}
          onChange={(e) => setTransactionDate(e.target.value)}
          required
          style={{ width: '100%', padding: '8px', fontSize: '14px' }}
        />
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
          Category:
        </label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(parseInt(e.target.value))}
          required
          style={{ width: '100%', padding: '8px', fontSize: '14px' }}
        >
          <option value="">Select a category</option>
          {filteredCategories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
          Notes (optional):
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add any notes..."
          maxLength={2000}
          rows={3}
          style={{ width: '100%', padding: '8px', fontSize: '14px', fontFamily: 'inherit' }}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          backgroundColor: loading ? '#ccc' : '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: loading ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? 'Saving...' : 'Add Transaction'}
      </button>
    </form>
  );
}
