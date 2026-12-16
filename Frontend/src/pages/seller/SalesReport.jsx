import { useState } from 'react';
import { useStore } from '../../Context/useStore';
import { useAuth } from '../../Context/useAuth';

const naira = (n) => `₦${n.toLocaleString()}`;

export default function SalesReport() {
  const { currentUser } = useAuth();
  const { orders, orderTotal } = useStore();

  const completed = orders.filter(
    (o) => o.sellerId === currentUser.id && o.status === 'Completed'
  );

  const months = [...new Set(completed.map((o) => o.date.slice(0, 7)))].sort();
  const [month, setMonth] = useState('all');

  const inRange = completed.filter((o) => month === 'all' || o.date.startsWith(month));
  const total = inRange.reduce((s, o) => s + orderTotal(o), 0);

  const byProduct = {};
  inRange.forEach((o) =>
    o.items.forEach((i) => {
      byProduct[i.name] = (byProduct[i.name] || 0) + i.qty * i.unitPrice;
    })
  );
  const ranked = Object.entries(byProduct).sort((a, b) => b[1] - a[1]);
  const max = ranked.length ? ranked[0][1] : 1;

  return (
    <section>
      <h2>Sales Report</h2>
      <div className="filters">
        <select value={month} onChange={(e) => setMonth(e.target.value)}>
          <option value="all">All time</option>
          {months.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      <div className="cards">
        <div className="card"><span>Total sales</span><strong>{naira(total)}</strong></div>
        <div className="card"><span>Completed orders</span><strong>{inRange.length}</strong></div>
      </div>

      <h3>Top products</h3>
      {ranked.length === 0 && <p className="muted">No completed sales in this period.</p>}
      {ranked.map(([name, value]) => (
        <div key={name} className="bar-row">
          <span className="bar-label">{name}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(value / max) * 100}%` }} />
          </div>
          <span className="bar-value">{naira(value)}</span>
        </div>
      ))}
    </section>
  );
}