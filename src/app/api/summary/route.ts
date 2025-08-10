import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

interface SummaryRow {
  id: number;
  name: string;
  monthly_limit: number;
  color: string;
  spent: number;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const now = new Date();
  const month = searchParams.get('month') ||
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const db = getDb();

  const rows = db.prepare(`
    SELECT
      c.id,
      c.name,
      c.monthly_limit,
      c.color,
      COALESCE(SUM(t.amount), 0) as spent
    FROM categories c
    LEFT JOIN transactions t
      ON t.category_id = c.id
      AND strftime('%Y-%m', t.date) = ?
    GROUP BY c.id
    ORDER BY c.name
  `).all(month) as SummaryRow[];

  const totalBudget = rows.reduce((s, r) => s + r.monthly_limit, 0);
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0);

  return NextResponse.json({
    month,
    categories: rows,
    totalBudget,
    totalSpent,
  });
}
