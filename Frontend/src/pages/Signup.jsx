import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/useAuth';
import { CATEGORIES, STATES } from '../Data/sampleData';
import { signupSide } from '../Data/authImages';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    shopName: '', category: CATEGORIES[0], state: STATES[0],
  });

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!role) return setError('Please choose whether you are a Seller or a Buyer.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    if (role === 'seller' && !form.shopName.trim()) return setError('Shop name is required.');
    setError('');
    setSubmitting(true);
    const result = await signup({ ...form, role });
    setSubmitting(false);
    if (!result.ok) return setError(result.message);
    navigate(role === 'seller' ? '/seller' : '/shop');
  };

  return (
    <div className="split-page">
      <div
        className="split-image"
        style={signupSide ? { backgroundImage: `url(${signupSide})` } : undefined}
      >
        <div className="split-caption">
          <h2>Join B Mart</h2>
          <p>Sell to buyers across Nigeria, or shop from verified vendors you can trust.</p>
        </div>
      </div>

      <div className="split-form">
        <form className="auth-card" onSubmit={submit}>
          <h1 className="logo">B MART</h1>
          <div className="role-toggle">
            <button type="button" className={role === 'seller' ? 'active' : ''} onClick={() => setRole('seller')}>I am a Seller</button>
            <button type="button" className={role === 'buyer' ? 'active' : ''} onClick={() => setRole('buyer')}>I am a Buyer</button>
          </div>
          <label>Full name
            <input name="name" value={form.name} onChange={change} required />
          </label>
          <label>Email
            <input name="email" type="email" value={form.email} onChange={change} required />
          </label>
          <label>Password
            <input name="password" type="password" value={form.password} onChange={change} required />
          </label>

          {role === 'seller' && (
            <>
              <label>Shop name
                <input name="shopName" value={form.shopName} onChange={change} />
              </label>
              <label>Main category
                <select name="category" value={form.category} onChange={change}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label>State
                <select name="state" value={form.state} onChange={change}>
                  {STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              <p className="muted small">New shops are reviewed and verified before the Verified badge appears.</p>
            </>
          )}

          {error && <p className="error">{error}</p>}
          <button className="btn primary wide" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
          <p className="muted center">Already registered? <Link to="/login">Login</Link></p>
        </form>
      </div>
    </div>
  );
}
