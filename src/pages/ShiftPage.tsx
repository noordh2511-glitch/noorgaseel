import { useState } from 'react';
import { openShift, closeShift } from '../services/erpService';

export default function ShiftPage() {
  const [cash, setCash] = useState('');

  return (
    <div style={{ padding: 20 }}>
      <h2>🕒 الوردية</h2>

      <input
        placeholder="المبلغ"
        type="number"
        value={cash}
        onChange={(e) => setCash(e.target.value)}
      />

      <div>
        <button onClick={() => openShift(+cash)}>فتح وردية</button>
        <button onClick={() => closeShift(+cash)}>إغلاق وردية</button>
      </div>
    </div>
  );
}
