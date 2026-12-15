import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [qs] = useSearchParams();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (f.password !== f.confirm) return setErr('Passwords do not match');
    setErr('');
    setBusy(true);
    try {
      await register(f.name, f.email, f.password);
      nav(qs.get('next') || '/account', { replace: true });
    } catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  };

  return (
    <div className="page auth">
      <div className="eyebrow">Clients</div>
      <h1>Create an account</h1>
      <p className="lead">Save residences, keep your viewings together and hear about off-market homes first.</p>
      <form className="panel form" onSubmit={submit}>
        <div className="field"><label>Name</label><input required value={f.name} onChange={set('name')} autoComplete="name" /></div>
        <div className="field"><label>Email</label><input type="email" required value={f.email} onChange={set('email')} autoComplete="email" /></div>
        <div className="two">
          <div className="field"><label>Password (8+)</label><input type="password" required minLength={8} value={f.password} onChange={set('password')} autoComplete="new-password" /></div>
          <div className="field"><label>Confirm</label><input type="password" required value={f.confirm} onChange={set('confirm')} autoComplete="new-password" /></div>
        </div>
        {err && <div className="err">{err}</div>}
        <button className="btn" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
        <small className="muted">Already a client? <Link to="/login" style={{ color: 'var(--amber)' }}>Sign in</Link></small>
      </form>
    </div>
  );
}
