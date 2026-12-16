import { useState } from 'react';
import { useStore } from '../../Context/useStore';
import { useAuth } from '../../Context/useAuth';
import StatusTag from '../../components/StatusTag';

const naira = (n) => `₦${n.toLocaleString()}`;
const FILTERS = ['All', 'Pending', 'Accepted', 'Shipped', 'Completed'];
const NEXT = { Pending: 'Accepted', Accepted: 'Shipped', Shipped: 'Completed' };
const ACTION = { Pending: 'Accept', Accepted: 'Mark Shipped' };

export default function Orders() {
  const { currentUser, getUser } = useAuth();
  const { orders, orderTotal, updateOrderStatus } = useStore();
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');

  const mine = orders
    .filter((o) => o.sellerId === currentUser.id)
    .filter((o) => filter === 'All' || o.status === filter);

  const advanceOrder = async (orderId, nextStatus) => {
    setError('');
    try {
      await updateOrderStatus(orderId, nextStatus);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <h2>Orders</h2>
      <div className="filters">
        {FILTERS.map((f) => (
          <button key={f} className={`btn ${filter === f ? 'primary' : ''}`} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}

      {mine.length === 0 && <p className="muted">No orders in this view.</p>}

      {mine.map((o) => {
        const buyer = getUser(o.buyerId);
        const buyerName = o.buyerName || buyer?.name;
        const buyerPhone = o.buyerPhone || buyer?.phone;
        return (
          <div key={o.id} className="order-card">
            <div className="row">
              <div>
                <strong>{o.id}</strong>
                <span className="muted"> · {o.date} · {buyerName}{buyerPhone ? ` (${buyerPhone})` : ''}</span>
              </div>
              <StatusTag status={o.status} />
            </div>
            <ul>
              {o.items.map((i) => (
                <li key={i.productId || i.name}>{i.name} x {i.qty} at {naira(i.unitPrice)}</li>
              ))}
            </ul>
            <p className="muted">Deliver to: {o.address}</p>
            <div className="row">
              <strong>Total: {naira(orderTotal(o))}</strong>
              {ACTION[o.status] && (
                <button className="btn primary" onClick={() => advanceOrder(o.id, NEXT[o.status])}>
                  {ACTION[o.status]}
                </button>
              )}
              {o.status === 'Shipped' && <span className="muted">Waiting for buyer to confirm</span>}
            </div>
          </div>
        );
      })}
    </section>
  );
}
