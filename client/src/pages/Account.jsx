import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ResidenceCard from '../components/ResidenceCard.jsx';
import { ViewingCard } from './ViewingPage.jsx';

export default function Account() {
  const { user, setUser, logout } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [saved, setSaved] = useState(null);
  const [viewings, setViewings] = useState(null);
  const [prof, setProf] = useState({ name: user.name, phone: user.phone || '' });
  const [pw, setPw] = useState({ current: '', next: '' });

  useEffect(() => { api('/auth/saved').then((d) => setSaved(d.residences)).catch(() => setSaved([])); }, [user.saved?.length]);
  const loadViewings = () => api('/viewings/mine').then((d) => setViewings(d.viewings)).catch(() => setViewings([]));
  useEffect(() => { loadViewings(); }, []);

  const cancel = async (v) => {
    if (!window.confirm(`Cancel your viewing of ${v.residence?.name}?`)) return;
    try { await api(`/viewings/ref/${v.reference}/cancel`, { method: 'PATCH', body: {} }); toast('Viewing cancelled'); loadViewings(); } catch (e) { toast(e.message, { error: true }); }
  };
  const saveProfile = async (e) => {
    e.preventDefault();
    try { const d = await api('/auth/me', { method: 'PUT', body: prof }); setUser(d.user); toast('Profile saved'); } catch (e2) { toast(e2.message, { error: true }); }
  };
  const savePw = async (e) => {
    e.preventDefault();
    try { await api('/auth/password', { method: 'PUT', body: pw }); setPw({ current: '', next: '' }); toast('Password updated'); } catch (e2) { toast(e2.message, { error: true }); }
  };

  return (
    <div className="page" style={{ maxWidth: 1320 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
        <div><div className="eyebrow">Client account</div><h1>{user.name.split(' ')[0]}&apos;s residences</h1></div>
        <button className="btn ghost danger" onClick={() => { logout(); nav('/'); }}>Sign out</button>
      </div>

      <h2 style={{ fontSize: 40, margin: '46px 0 18px' }}>Private viewings</h2>
      {viewings === null && <p className="muted">Loading…</p>}
      {viewings?.length === 0 && <p className="muted">No viewings yet. Book one from any residence page.</p>}
      <div style={{ display: 'grid', gap: 14 }}>{viewings?.map((v) => <ViewingCard key={v._id} v={v} onCancel={cancel} />)}</div>

      <h2 style={{ fontSize: 40, margin: '46px 0 18px' }}>Saved</h2>
      {saved?.length === 0 && <p className="muted">Tap the heart on any residence to keep it here.</p>}
      <div className="grid">{saved?.map((r) => <ResidenceCard key={r._id} r={r} />)}</div>

      <div className="cols" style={{ marginTop: 46 }}>
        <form className="panel form" onSubmit={saveProfile}>
          <div className="eyebrow">Profile</div>
          <div className="two">
            <div className="field"><label>Name</label><input value={prof.name} onChange={(e) => setProf({ ...prof, name: e.target.value })} /></div>
            <div className="field"><label>Phone</label><input value={prof.phone} onChange={(e) => setProf({ ...prof, phone: e.target.value })} /></div>
          </div>
          <div className="field"><label>Email</label><input value={user.email} disabled /></div>
          <button className="btn">Save profile</button>
        </form>
        <form className="panel form" onSubmit={savePw}>
          <div className="eyebrow">Password</div>
          <div className="field"><label>Current</label><input type="password" required value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></div>
          <div className="field"><label>New (8+)</label><input type="password" required minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></div>
          <button className="btn ghost">Update password</button>
        </form>
      </div>
    </div>
  );
}
