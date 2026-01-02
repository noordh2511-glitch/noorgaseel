import { useState } from 'react';
import { addExpense } from '../services/erpService';

export default function ExpensesPage() {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  return (
    <div style={{ padding: 20 }}>
      <h2>💸 المصاريف</h2>

      <input
        placeholder="المبلغ"
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <input
        placeholder="السبب"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />

      <button onClick={() => addExpense(+amount, note)}>إضافة مصروف</button>
    </div>
  );
}
