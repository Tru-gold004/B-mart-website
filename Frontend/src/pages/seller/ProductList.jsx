import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../Context/useStore';
import { useAuth } from '../../Context/useAuth';

const naira = (n) => `₦${n.toLocaleString()}`;

export default function ProductList() {
  const { currentUser } = useAuth();
  const { products, deleteProduct, updateProduct } = useStore();
  const [error, setError] = useState('');
  const mine = products.filter((p) => p.sellerId === currentUser.id);

  const toggleAvailability = async (product) => {
    setError('');
    try {
      await updateProduct(product.id, { available: !product.available });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    setError('');
    try {
      await deleteProduct(product.id);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <div className="row">
        <h2>Products</h2>
        <Link className="btn primary" to="/seller/products/new"><i className="fa-solid fa-plus"></i>Add Product</Link>
      </div>
      {error && <p className="error">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th>
          </tr>
        </thead>
        <tbody>
          {mine.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.category}</td>
              <td>{naira(p.price)}</td>
              <td>{p.stock}</td>
              <td>
                <button
                  className={`tag ${p.available ? 'completed' : 'new'} clickable`}
                  onClick={() => toggleAvailability(p)}
                  title="Click to toggle availability"
                >
                  {p.available ? 'Available' : 'Unavailable'}
                </button>
              </td>
              <td className="actions">
                <Link className="btn" to={`/seller/products/${p.id}/edit`}>Edit</Link>
                <button
                  className="btn danger"
                  onClick={() => handleDelete(p)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {mine.length === 0 && (
            <tr><td colSpan="6" className="muted">No products yet. Add your first one.</td></tr>
          )}
        </tbody>
      </table>
    </section>
  );
}
