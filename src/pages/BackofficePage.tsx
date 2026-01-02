import React, { useEffect, useState } from 'react';
import {
  addService,
  deleteService,
  getAllServices,
  ServiceRow,
} from '../services/servicesMatrixService';

export default function BackofficeServicesPage() {
  const [rows, setRows] = useState<ServiceRow[]>([]);
  const [form, setForm] = useState<ServiceRow>({
    category: '',
    item: '',
    service: '',
    price: 0,
  });

  async function load() {
    setRows(await getAllServices());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd() {
    if (!form.category || !form.item || !form.service) return;
    await addService(form);
    setForm({ category: '', item: '', service: '', price: 0 });
    load();
  }

  async function handleDelete(id?: string) {
    if (!id) return;
    await deleteService(id);
    load();
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>🛠️ إدارة الخدمات والأسعار</h2>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 10,
        }}
      >
        <input
          placeholder="الفئة"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        />
        <input
          placeholder="الصنف"
          value={form.item}
          onChange={(e) => setForm({ ...form, item: e.target.value })}
        />
        <input
          placeholder="الخدمة"
          value={form.service}
          onChange={(e) => setForm({ ...form, service: e.target.value })}
        />
        <input
          type="number"
          placeholder="السعر"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: +e.target.value })}
        />
      </div>

      <button onClick={handleAdd} style={{ marginTop: 10 }}>
        ➕ إضافة
      </button>

      <hr />

      {rows.map((r) => (
        <div
          key={r.id}
          style={{ display: 'flex', justifyContent: 'space-between' }}
        >
          <span>
            {r.category} / {r.item} / {r.service}
          </span>
          <span>{r.price}</span>
          <button onClick={() => handleDelete(r.id)}>🗑️</button>
        </div>
      ))}
    </div>
  );
}
