import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM categories ORDER BY name').all();
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, monthly_limit, color } = body;

  if (!name || monthly_limit == null) {
    return NextResponse.json(
      { error: 'name and monthly_limit are required' },
      { status: 400 }
    );
  }

  const db = getDb();
  try {
    const result = db.prepare(
      'INSERT INTO categories (name, monthly_limit, color) VALUES (?, ?, ?)'
    ).run(name, monthly_limit, color || '#6b7280');

    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid);
    return NextResponse.json(category, { status: 201 });
  } catch (err: any) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return NextResponse.json({ error: 'Category already exists' }, { status: 409 });
    }
    throw err;
  }
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, name, monthly_limit, color } = body;

  if (!id) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!existing) {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }

  db.prepare(
    'UPDATE categories SET name = ?, monthly_limit = ?, color = ? WHERE id = ?'
  ).run(
    name || (existing as any).name,
    monthly_limit ?? (existing as any).monthly_limit,
    color || (existing as any).color,
    id
  );

  const updated = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'id param required' }, { status: 400 });
  }

  const db = getDb();
  const result = db.prepare('DELETE FROM categories WHERE id = ?').run(id);

  if (result.changes === 0) {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
