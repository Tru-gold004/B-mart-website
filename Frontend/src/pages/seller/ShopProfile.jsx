import { useState } from 'react';
import { useAuth } from '../../Context/useAuth';
import { CATEGORIES, STATES } from '../../Data/sampleData';

export default function ShopProfile() {
  const { currentUser, getShop, updateShop } = useAuth();
  const shop = getShop(currentUser.id);

  const [form, setForm] = useState({
    shopName: shop?.shopName || '',
    description: shop?.description || '',
    category: shop?.category || CATEGORIES[0],
    state: shop?.state || STATES[0],
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  if (!shop) {
    return <p className="muted">Loading shop details...</p>;
  }

  const change = (e) => {
    setSaved(false);
    setError('');
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await updateShop(currentUser.id, form);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <h2>My Shop</h2>
      <p>
        Status:{' '}
        <span className={`tag ${shop.verified ? 'completed' : 'new'}`}>
          {shop.verified ? 'Verified vendor' : 'Awaiting verification'}
        </span>
      </p>
      <form className="form" onSubmit={submit}>
        <label>Shop name
          <input name="shopName" value={form.shopName} onChange={change} required />
        </label>
        <label>Category
          <select name="category" value={form.category} onChange={change}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>State
          <select name="state" value={form.state} onChange={change}>
            {STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Description
          <textarea name="description" rows="4" value={form.description} onChange={change} />
        </label>
        {error && <p className="error">{error}</p>}
        {saved && <p className="success">Shop saved.</p>}
        <button className="btn primary">Save</button>
      </form>
    </section>
  );
}
