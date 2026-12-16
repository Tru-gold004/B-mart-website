import { Link } from 'react-router-dom';
import { useStore } from '../../Context/useStore';
import { useAuth } from '../../Context/useAuth';
import StatusTag from '../../components/StatusTag';

const naira = (n) => `₦${n.toLocaleString()}`;

export default function Dashboard() {
  const { currentUser, getUser } = useAuth();
  const { products, orders, orderTotal } = useStore();

  const myProducts = products.filter((p) => p.sellerId === currentUser.id);
  const myOrders = orders.filter((o) => o.sellerId === currentUser.id);

  const totalSales = myOrders
    .filter((o) => o.status === 'Completed')
    .reduce((sum, o) => sum + orderTotal(o), 0);
  const newOrders = myOrders.filter((o) => o.status === 'Pending').length;
  const lowStock = myProducts.filter((p) => p.stock <= 5).length;

  return (
    <section>
      <h2>Dashboard</h2>
      <div className="cards">
        <div className="card"><span><i className="fa-solid fa-naira-sign"></i>Completed sales</span><strong>{naira(totalSales)}</strong></div>
        <div className="card"><span><i className="fa-solid fa-bell"></i>New orders</span><strong>{newOrders}</strong></div>
        <div className="card"><span><i className="fa-solid fa-box-open"></i>Products</span><strong>{myProducts.length}</strong></div>
        <div className="card"><span><i className="fa-solid fa-triangle-exclamation"></i>Low stock</span><strong>{lowStock}</strong></div>
      </div>

      <div className="row">
        <h3>Recent orders</h3>
        <Link to="/seller/orders">View all</Link>
      </div>
      <table>
        <thead>
          <tr><th>Order</th><th>Buyer</th><th>Total</th><th>Status</th></tr>
        </thead>
        <tbody>
          {myOrders.slice(0, 5).map((o) => (
            <tr key={o.id}>
              <td>{o.id}</td>
              <td>{o.buyerName || getUser(o.buyerId)?.name}</td>
              <td>{naira(orderTotal(o))}</td>
              <td><StatusTag status={o.status} /></td>
            </tr>
          ))}
          {myOrders.length === 0 && (
            <tr><td colSpan="4" className="muted">No orders yet.</td></tr>
          )}
        </tbody>
      </table>
    </section>
  );
}