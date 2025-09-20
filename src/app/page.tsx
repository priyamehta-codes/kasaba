'use client';

import { useState } from 'react';
import CategoryList from '@/components/CategoryList';
import TransactionForm from '@/components/TransactionForm';
import BudgetChart from '@/components/BudgetChart';

function getCurrentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function Home() {
  const [month] = useState(getCurrentMonth);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-1">Dashboard</h2>
        <p className="text-gray-500 text-sm">Monthly budget overview for {month}</p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <BudgetChart month={month} refreshKey={refreshKey} />
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <CategoryList key={`cat-${refreshKey}`} />
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <TransactionForm
          month={month}
          onAdd={() => setRefreshKey(k => k + 1)}
        />
      </div>
    </div>
  );
}
