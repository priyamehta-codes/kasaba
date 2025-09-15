'use client';

import { useState, useEffect } from 'react';

interface CategorySummary {
  id: number;
  name: string;
  monthly_limit: number;
  color: string;
  spent: number;
}

interface SummaryData {
  month: string;
  categories: CategorySummary[];
  totalBudget: number;
  totalSpent: number;
}

interface Props {
  month: string;
  refreshKey?: number;
}

export default function BudgetChart({ month, refreshKey }: Props) {
  const [data, setData] = useState<SummaryData | null>(null);

  useEffect(() => {
    fetch(`/api/summary?month=${month}`)
      .then(r => r.json())
      .then(setData);
  }, [month, refreshKey]);

  if (!data || data.categories.length === 0) {
    return (
      <div className="text-sm text-gray-500">
        Add some categories and transactions to see the chart.
      </div>
    );
  }

  const maxVal = Math.max(
    ...data.categories.map(c => Math.max(c.monthly_limit, c.spent))
  );

  function pct(val: number) {
    if (maxVal === 0) return 0;
    return Math.min((val / maxVal) * 100, 100);
  }

  return (
    <div>
      <h3 className="text-lg font-medium text-gray-800 mb-4">Budget vs Actual</h3>

      <div className="flex items-center gap-4 mb-4 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-gray-300 inline-block" />
          Budget
        </div>
        <div className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-blue-500 inline-block" />
          Spent
        </div>
      </div>

      <div className="space-y-3">
        {data.categories.map(cat => {
          const overBudget = cat.spent > cat.monthly_limit;
          return (
            <div key={cat.id}>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium">{cat.name}</span>
                <span className={overBudget ? 'text-red-600 font-medium' : 'text-gray-600'}>
                  ${cat.spent.toFixed(2)} / ${cat.monthly_limit.toFixed(2)}
                </span>
              </div>
              <div className="relative h-6 bg-gray-100 rounded overflow-hidden">
                <div
                  className="absolute top-0 left-0 h-full bg-gray-300 rounded"
                  style={{ width: `${pct(cat.monthly_limit)}%` }}
                />
                <div
                  className={`absolute top-0 left-0 h-full rounded ${overBudget ? 'bg-red-400' : 'bg-blue-500'}`}
                  style={{ width: `${pct(cat.spent)}%`, opacity: 0.85 }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-gray-200 flex justify-between text-sm">
        <span className="text-gray-600">Total</span>
        <span className={data.totalSpent > data.totalBudget ? 'text-red-600 font-medium' : 'text-gray-800 font-medium'}>
          ${data.totalSpent.toFixed(2)} / ${data.totalBudget.toFixed(2)}
        </span>
      </div>
    </div>
  );
}
