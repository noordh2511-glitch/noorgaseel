import { useState } from 'react';
import { openDriverShift, closeDriverShift } from '../services/invoicesService';

export default function DriverShiftPage() {
  const [driverName, setDriverName] = useState('');
  const [shiftId, setShiftId] = useState('');
  const [total, setTotal] = useState(0);

  return (
    <div style={{ padding: 24 }}>
      <h2>👤 وردية السائق</h2>

      <h3>فتح وردية</h3>
      <input
        placeholder="اسم السائق"
        value={driverName}
        onChange={(e) => setDriverName(e.target.value)}
      />
      <button onClick={() => openDriverShift(driverName)}>▶️ فتح</button>

      <hr />

      <h3>إغلاق وردية</h3>
      <input
        placeholder="ID الوردية"
        value={shiftId}
        onChange={(e) => setShiftId(e.target.value)}
      />
      <input
        type="number"
        placeholder="المبلغ المحصل"
        value={total}
        onChange={(e) => setTotal(Number(e.target.value))}
      />
      <button onClick={() => closeDriverShift(shiftId, total)}>⏹️ إغلاق</button>
    </div>
  );
}
