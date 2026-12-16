import { useState } from 'react';
import { useAuth } from '../../Context/useAuth';
import { STATES } from '../../Data/sampleData';

export default function Profile() {
  const { currentUser, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: currentUser.name,
    phone: currentUser.phone || '',
    address: currentUser.address || '',
    state: currentUser.state || STATES[0],
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const change = (e) => {
    setSaved(false);
    setError('');
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await updateUser(form);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>Profile</h2>
      <form className="form" onSubmit={submit}>
        <label>Name
          <input name="name" value={form.name} onChange={change} required />
        </label>
        <label>Email
          <input value={currentUser.email} disabled />
        </label>
        <label>Phone
          <input name="phone" value={form.phone} onChange={change} />
        </label>
        <label>Saved delivery address
          <input name="address" value={form.address} onChange={change} />
        </label>
        <label>State
          <select name="state" value={form.state} onChange={change}>
            {STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        {error && <p className="error">{error}</p>}
        {saved && <p className="success">Profile saved.</p>}
        <button className="btn primary">Save</button>
      </form>
    </div>
  );
}
