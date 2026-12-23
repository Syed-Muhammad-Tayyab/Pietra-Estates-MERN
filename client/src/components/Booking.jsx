import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, prettyDate, request } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Private viewing: pick a day → a free slot → your details. One household per slot.
export function BookingPanel({ residence }) {
  const { user } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [avail, setAvail] = useState(null);
  const [date, setDate] = useState(null);
  const [slot, setSlot] = useState(null);
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', household: 2, notes: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const load = () =>
    api(`/viewings/availability?residence=${residence.slug}`)
      .then((d) => {
        setAvail(d);
        const first = d.days?.find((x) => x.slots.some((s) => s.free));
        setDate((cur) => cur || first?.date || null);
      })
      .catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [residence.slug]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (user) setF((s) => ({ ...s, name: s.name || user.name, email: user.email, phone: s.phone || user.phone || '' })); }, [user]);

  const day = useMemo(() => avail?.days?.find((d) => d.date === date), [avail, date]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!slot) return setErr('Choose a time for your viewing');
    setErr('');
    setBusy(true);
    try {
      const { viewing } = await api('/viewings', { method: 'POST', body: { residence: residence.slug, date, slot, ...f } });
      toast(`Viewing requested · ${viewing.reference}`);
      nav(`/viewing/${viewing.reference}?email=${encodeURIComponent(viewing.email)}&new=1`);
    } catch (e2) {
      setErr(e2.message);
      if (e2.status === 409) { setSlot(null); load(); }
    } finally {
      setBusy(false);
    }
  };

  if (!avail) return <p className="muted">{err || 'Checking the diary…'}</p>;
  if (!avail.bookable) return null;

  return (
    <form className="form" onSubmit={submit}>
      <div className="field">
        <label>Choose a day</label>
        <div className="dates">
          {avail.days.map((d) => {
            const [, m, dd] = d.date.split('-');
            const full = !d.slots.some((s) => s.free);
            return (
              <button type="button" key={d.date} className={`date${d.date === date ? ' on' : ''}${full ? ' full' : ''}`} disabled={full}
                onClick={() => { setDate(d.date); setSlot(null); }}>
                {WD[d.weekday]}<b>{Number(dd)}</b>{new Date(2000, Number(m) - 1, 1).toLocaleString('en-GB', { month: 'short' })}
              </button>
            );
          })}
        </div>
      </div>
      {day && (
        <div className="field">
          <label>{prettyDate(day.date)} · choose a time</label>
          <div className="slots">
            {day.slots.map((s) => (
              <button type="button" key={s.time} className={`slot${s.time === slot ? ' on' : ''}${s.free ? '' : ' taken'}`} disabled={!s.free} onClick={() => setSlot(s.time)}>
                {s.time}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="two">
        <div className="field"><label>Full name</label><input required value={f.name} onChange={set('name')} autoComplete="name" /></div>
        <div className="field"><label>Phone</label><input required value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="+1 310 555 0144" /></div>
      </div>
      <div className="two">
        <div className="field"><label>Email</label><input type="email" required value={f.email} onChange={set('email')} disabled={!!user} autoComplete="email" /></div>
        <div className="field">
          <label>Household</label>
          <select value={f.household} onChange={set('household')}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'person' : 'people'}</option>)}</select>
        </div>
      </div>
      <div className="field"><label>Anything the agent should know? (optional)</label><textarea value={f.notes} onChange={set('notes')} maxLength={600} placeholder="Schools, commute, timing of a move…" /></div>
      {err && <div className="err">{err}</div>}
      <button className="btn amber" disabled={busy || !slot}>{busy ? 'Booking…' : slot ? `Request ${slot} on ${prettyDate(date, { day: 'numeric', month: 'short' })}` : 'Choose a time'}</button>
      <small className="muted">Viewings are 75 minutes, one household at a time. You'll get a reference to manage or cancel your booking.</small>
    </form>
  );
}

export function EnquiryForm({ residence }) {
  const { user } = useAuth();
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', phone: '', message: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const d = await api('/leads', { method: 'POST', body: { type: 'enquiry', residence: residence?.slug, ...f } });
      setMsg(d.message);
      setF({ ...f, message: '' });
    } catch (e2) { setErr(e2.message); }
  };
  return (
    <form className="form" onSubmit={submit}>
      <div className="two">
        <div className="field"><label>Name</label><input value={f.name} onChange={set('name')} /></div>
        <div className="field"><label>Email</label><input type="email" required value={f.email} onChange={set('email')} /></div>
      </div>
      <div className="field"><label>Your question</label><textarea required value={f.message} onChange={set('message')} placeholder="Ask about the land, the build, the neighbours, the numbers…" /></div>
      {err && <div className="err">{err}</div>}
      {msg && <div className="ok">{msg}</div>}
      <button className="btn ghost">Send to the listing agent</button>
    </form>
  );
}

export function FactSheetForm({ residence }) {
  const { user } = useAuth();
  const [email, setEmail] = useState(user?.email || '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const toast = useToast();
  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const res = await request(`/api/residences/${residence.slug}/factsheet`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, name: user?.name }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'Could not create the fact sheet');
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${residence.slug}-fact-sheet.pdf`;
      a.click();
      toast('Fact sheet downloaded');
    } catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  };
  return (
    <form className="form" onSubmit={submit}>
      <div className="field"><label>Email for the fact sheet</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      {err && <div className="err">{err}</div>}
      <button className="btn ghost" disabled={busy}>{busy ? 'Preparing PDF…' : 'Download fact sheet (PDF)'}</button>
    </form>
  );
}

export function InterestForm({ residence }) {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try {
      const d = await api('/leads', { method: 'POST', body: { type: 'interest', residence: residence?.slug, email } });
      setMsg(d.message);
      setEmail('');
    } catch (e2) { setErr(e2.message); }
  };
  return (
    <form className="form" onSubmit={submit}>
      <div className="field"><label>Email</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" /></div>
      {err && <div className="err">{err}</div>}
      {msg && <div className="ok">{msg}</div>}
      <button className="btn amber">Join the private list</button>
    </form>
  );
}
