import { useState } from 'react';
import { useStore } from '../../Context/useStore';
import { useAuth } from '../../Context/useAuth';
import StatusTag from '../../components/StatusTag';

const naira = (n) => `₦${n.toLocaleString()}`;
const STEPS = ['Pending', 'Accepted', 'Shipped', 'Completed'];

export default function MyOrders() {
  const { currentUser, getShop } = useAuth();
  const { orders, orderTotal, updateOrderStatus } = useStore();
  const [error, setError] = useState('');

  const mine = orders.filter((o) => o.buyerId === currentUser.id);

  const confirmReceived = async (orderId) => {
    setError('');
    try {
      await updateOrderStatus(orderId, 'Completed');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>My Orders</h2>
      {error && <p className="error">{error}</p>}
      {mine.length === 0 && <p className="muted">You have no orders yet.</p>}

      {mine.map((o) => (
        <div key={o.id} className="order-card">
          <div className="row">
            <div>
              <strong>{o.id}</strong>
              <span className="muted"> · {o.date} · {o.shopName || getShop(o.sellerId)?.shopName}</span>
            </div>
            <StatusTag status={o.status} />
          </div>

          <div className="tracker">
            {STEPS.map((s, idx) => (
              <div key={s} className={`step ${idx <= STEPS.indexOf(o.status) ? 'done' : ''}`}>{s}</div>
            ))}
          </div>

          <ul>
            {o.items.map((i) => (
              <li key={i.productId || i.name}>{i.name} x {i.qty} ({naira(i.unitPrice)} each)</li>
            ))}
          </ul>
          <div className="row">
            <strong>Total: {naira(orderTotal(o))}</strong>
            <span className="muted small">
              Payment: {o.paymentMethod?.replace('_', ' ') || 'Not specified'} · {o.paid ? 'Paid' : 'Pending'}
            </span>
            {o.status === 'Shipped' && (
              <button className="btn primary" onClick={() => confirmReceived(o.id)}>
                Confirm Received
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
