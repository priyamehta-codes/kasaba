'use client';

import { useState, useEffect } from 'react';

interface Category {
  id: number;
  name: string;
}

interface Transaction {
  id: number;
  category_id: number;
  category_name: string;
  amount: number;
  description: string;
  date: string;
}

interface Props {
  onAdd?: () => void;
  month?: string;
}

export default function TransactionForm({ onAdd, month }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetch('/api/categories').then(r => r.json()).then(setCategories);
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [month]);

  async function fetchTransactions() {
    const params = month ? `?month=${month}` : '';
    const res = await fetch(`/api/transactions${params}`);
    setTransactions(await res.json());
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!categoryId || !amount) return;

    await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category_id: parseInt(categoryId),
        amount: parseFloat(amount),
        description,
        date,
      }),
    });

    setAmount('');
    setDescription('');
    fetchTransactions();
    onAdd?.();
  }

  async function handleDelete(id: number) {
    await fetch(`/api/transactions?id=${id}`, { method: 'DELETE' });
    fetchTransactions();
    onAdd?.();
  }

  return (
    <div>
      <h3 className="text-lg font-medium text-gray-800 mb-3">Transactions</h3>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-4 flex-wrap">
        <select
          value={categoryId}
          onChange={e => setCategoryId(e.target.value)}
          className="border border-gray-300 rounded px-3 py-1.5 text-sm"
        >
          <option value="">Select category</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          step="0.01"
          min="0"
          className="border border-gray-300 rounded px-3 py-1.5 text-sm w-28"
        />
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          className="border border-gray-300 rounded px-3 py-1.5 text-sm flex-1 min-w-[120px]"
        />
        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          className="border border-gray-300 rounded px-3 py-1.5 text-sm"
        />
        <button type="submit" className="bg-gray-900 text-white px-4 py-1.5 rounded text-sm hover:bg-gray-700">
          Add
        </button>
      </form>

      {transactions.length === 0 ? (
        <p className="text-sm text-gray-500">No transactions this month.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="pb-2 font-medium">Date</th>
                <th className="pb-2 font-medium">Category</th>
                <th className="pb-2 font-medium">Description</th>
                <th className="pb-2 font-medium text-right">Amount</th>
                <th className="pb-2"></th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(tx => (
                <tr key={tx.id} className="border-b border-gray-100">
                  <td className="py-2 text-gray-600">{tx.date}</td>
                  <td className="py-2">{tx.category_name}</td>
                  <td className="py-2 text-gray-600">{tx.description || '-'}</td>
                  <td className="py-2 text-right font-medium">${tx.amount.toFixed(2)}</td>
                  <td className="py-2 text-right">
                    <button
                      onClick={() => handleDelete(tx.id)}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
