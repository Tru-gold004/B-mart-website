import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/useAuth';
import { loginBg } from '../Data/authImages';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!role) return setError('Please select Seller or Buyer.');
    setError('');
    setSubmitting(true);
    const result = await login(email.trim(), password, role);
    setSubmitting(false);
    if (!result.ok) return setError(result.message);
    navigate(role === 'seller' ? '/seller' : '/shop');
  };

  return (
    <div
      className={`auth-page ${loginBg ? 'auth-bg' : ''}`}
      style={loginBg ? { backgroundImage: `url(${loginBg})` } : undefined}
    >
      <form className="auth-card" onSubmit={submit}>
        <h1 className="logo">B MART</h1>
        <div className="role-toggle">
          <button type="button" className={role === 'seller' ? 'active' : ''} onClick={() => setRole('seller')}>Seller</button>
          <button type="button" className={role === 'buyer' ? 'active' : ''} onClick={() => setRole('buyer')}>Buyer</button>
        </div>
        <label>Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn primary wide" disabled={submitting}>{submitting ? 'Logging in...' : 'Login'}</button>
        <p className="muted center">New here? <Link to="/signup">Sign up</Link></p>
        <p className="muted center small">Demo: seller@bmart.com or buyer@bmart.com, password 123456</p>
      </form>
    </div>
  );
}
