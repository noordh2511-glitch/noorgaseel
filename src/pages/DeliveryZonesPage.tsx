import { useEffect, useState } from 'react';
import { addZone, getZones, DeliveryZone } from '../services/deliveryService';

export default function DeliveryZonesPage() {
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState(0);

  async function load() {
    const data = await getZones();
    setZones(data);
  }

  async function add() {
    if (!name || price <= 0) return;
    await addZone({ name, price });
    setName('');
    setPrice(0);
    load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>🚚 مناطق التوصيل</h2>

      <input
        placeholder="اسم المنطقة"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        type="number"
        placeholder="السعر"
        value={price}
        onChange={(e) => setPrice(Number(e.target.value))}
      />
      <button onClick={add}>➕ إضافة</button>

      <ul>
        {zones.map((z) => (
          <li key={z.id}>
            {z.name} – {z.price} JD
          </li>
        ))}
      </ul>
    </div>
  );
}
