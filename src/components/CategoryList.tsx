'use client';

import { useState, useEffect } from 'react';

interface Category {
  id: number;
  name: string;
  monthly_limit: number;
  color: string;
}

export default function CategoryList() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [limit, setLimit] = useState('');
  const [color, setColor] = useState('#6b7280');
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchCategories() {
    const res = await fetch('/api/categories');
    const data = await res.json();
    setCategories(data);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !limit) return;

    const payload = {
      name: name.trim(),
      monthly_limit: parseFloat(limit),
      color,
      ...(editingId ? { id: editingId } : {}),
    };

    await fetch('/api/categories', {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    setName('');
    setLimit('');
    setColor('#6b7280');
    setEditingId(null);
    fetchCategories();
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this category and all its transactions?')) return;
    await fetch(`/api/categories?id=${id}`, { method: 'DELETE' });
    fetchCategories();
  }

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setName(cat.name);
    setLimit(String(cat.monthly_limit));
    setColor(cat.color);
  }

  return (
    <div>
      <h3 className="text-lg font-medium text-gray-800 mb-3">Budget Categories</h3>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-4 flex-wrap">
        <input
          type="text"
          placeholder="Category name"
          value={name}
          onChange={e => setName(e.target.value)}
          className="border border-gray-300 rounded px-3 py-1.5 text-sm flex-1 min-w-[140px]"
        />
        <input
          type="number"
          placeholder="Monthly limit"
          value={limit}
          onChange={e => setLimit(e.target.value)}
          step="0.01"
          min="0"
          className="border border-gray-300 rounded px-3 py-1.5 text-sm w-32"
        />
        <input
          type="color"
          value={color}
          onChange={e => setColor(e.target.value)}
          className="h-9 w-9 rounded border border-gray-300 cursor-pointer"
        />
        <button
          type="submit"
          className="bg-gray-900 text-white px-4 py-1.5 rounded text-sm hover:bg-gray-700"
        >
          {editingId ? 'Update' : 'Add'}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={() => { setEditingId(null); setName(''); setLimit(''); setColor('#6b7280'); }}
            className="text-sm text-gray-500 hover:text-gray-800"
          >
            Cancel
          </button>
        )}
      </form>

      {categories.length === 0 ? (
        <p className="text-sm text-gray-500">No categories yet. Add one above.</p>
      ) : (
        <ul className="space-y-2">
          {categories.map(cat => (
            <li key={cat.id} className="flex items-center justify-between bg-white rounded border border-gray-200 px-4 py-2">
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                <span className="text-sm font-medium">{cat.name}</span>
                <span className="text-sm text-gray-500">${cat.monthly_limit.toFixed(2)}/mo</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(cat)} className="text-xs text-blue-600 hover:underline">Edit</button>
                <button onClick={() => handleDelete(cat.id)} className="text-xs text-red-500 hover:underline">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
