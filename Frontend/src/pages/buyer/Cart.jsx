import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../Context/useStore';
import { useAuth } from '../../Context/useAuth';

const naira = (n) => `₦${n.toLocaleString()}`;
const PAYMENT_METHODS = [
  { value: 'bank_transfer', label: 'Bank transfer' },
  { value: 'card', label: 'Card' },
  { value: 'ussd', label: 'USSD' },
];

export default function Cart() {
  const { currentUser } = useAuth();
  const { cartDetails, cartTotal, setCartQty, removeFromCart, placeOrder } = useStore();
  const [address, setAddress] = useState(currentUser.address || '');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].value);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleQtyChange = async (productId, rawValue, maxStock) => {
    const parsed = Math.floor(Number(rawValue));
    if (!rawValue || Number.isNaN(parsed) || parsed < 1) return;
    const clamped = Math.min(maxStock, parsed);
    try {
      await setCartQty(productId, clamped);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const checkout = async (e) => {
    e.preventDefault();
    if (!address.trim()) {
      return setMessage({ type: 'error', text: 'Enter a delivery address.' });
    }
    setSubmitting(true);
    const result = await placeOrder(address, paymentMethod);
    setSubmitting(false);
    setMessage(
      result.ok
        ? { type: 'success', text: `Order placed (${result.orders.length} order${result.orders.length > 1 ? 's' : ''}). Payment is pending; this demo only records your selected method.` }
        : { type: 'error', text: result.message }
    );
  };

  if (cartDetails.length === 0) {
    return (
      <div>
        <h2>Your Cart</h2>
        {message.type === 'success' && (
          <p className="success">{message.text} <Link to="/shop/orders">Track your orders</Link></p>
        )}
        {message.type !== 'success' && <p className="muted">Your cart is empty. <Link to="/shop">Start shopping</Link></p>}
      </div>
    );
  }

  return (
    <div>
      <h2>Your Cart</h2>
      <table>
        <thead>
          <tr><th>Item</th><th>Price</th><th>Qty</th><th>Subtotal</th><th></th></tr>
        </thead>
        <tbody>
          {cartDetails.map((i) => (
            <tr key={i.productId}>
              <td>{i.product.name}</td>
              <td>{naira(i.product.price)}</td>
              <td>
                <input
                  type="number" min="1" max={i.product.stock} value={i.qty} className="qty"
                  onChange={(e) => handleQtyChange(i.productId, e.target.value, i.product.stock)}
                />
              </td>
              <td>{naira(i.product.price * i.qty)}</td>
              <td><button className="btn danger" onClick={() => removeFromCart(i.productId)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      <form className="form checkout" onSubmit={checkout}>
        <h3>Checkout</h3>
        <label>Delivery address
          <input value={address} onChange={(e) => setAddress(e.target.value)} />
        </label>
        <fieldset className="payment-options">
          <legend>Payment method</legend>
          {PAYMENT_METHODS.map((method) => (
            <label key={method.value}>
              <input
                type="radio"
                name="paymentMethod"
                value={method.value}
                checked={paymentMethod === method.value}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              {method.label}
            </label>
          ))}
        </fieldset>
        <p className="muted small">Payment processing is not connected yet. No payment will be charged.</p>
        <p className="price big">Total: {naira(cartTotal)}</p>
        {message.text && <p className={message.type}>{message.text}</p>}
        <button className="btn primary" disabled={submitting}>{submitting ? 'Placing Order...' : 'Place Order'}</button>
      </form>
    </div>
  );
}
