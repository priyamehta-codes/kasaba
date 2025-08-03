import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const month = searchParams.get('month'); // format: YYYY-MM
  const categoryId = searchParams.get('category_id');

  const db = getDb();
  let query = `
    SELECT t.*, c.name as category_name
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
  `;
  const conditions: string[] = [];
  const params: any[] = [];

  if (month) {
    conditions.push("strftime('%Y-%m', t.date) = ?");
    params.push(month);
  }
  if (categoryId) {
    conditions.push('t.category_id = ?');
    params.push(categoryId);
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  query += ' ORDER BY t.date DESC, t.id DESC';

  const rows = db.prepare(query).all(...params);
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { category_id, amount, description, date } = body;

  if (!category_id || amount == null) {
    return NextResponse.json(
      { error: 'category_id and amount are required' },
      { status: 400 }
    );
  }

  const db = getDb();

  // make sure category exists
  const cat = db.prepare('SELECT id FROM categories WHERE id = ?').get(category_id);
  if (!cat) {
    return NextResponse.json({ error: 'category not found' }, { status: 404 });
  }

  const result = db.prepare(
    'INSERT INTO transactions (category_id, amount, description, date) VALUES (?, ?, ?, ?)'
  ).run(category_id, amount, description || '', date || new Date().toISOString().split('T')[0]);

  const tx = db.prepare(`
    SELECT t.*, c.name as category_name
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.id = ?
  `).get(result.lastInsertRowid);

  return NextResponse.json(tx, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'id param required' }, { status: 400 });
  }

  const db = getDb();
  const result = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);

  if (result.changes === 0) {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
