import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, prettyDate, statusLabel } from '../api.js';
import { useToast } from '../context/ToastContext.jsx';

const FLOW = ['requested', 'confirmed', 'completed'];

export function ViewingCard({ v, onCancel }) {
  const at = FLOW.indexOf(v.status);
  const ics = () => {
    const [y, m, d] = v.date.split('-').map(Number);
    const [hh, mm] = v.slot.split(':').map(Number);
    const p = (x) => String(x).padStart(2, '0');
    const fmt = (t) => `${t.getFullYear()}${p(t.getMonth() + 1)}${p(t.getDate())}T${p(t.getHours())}${p(t.getMinutes())}00`;
    const s0 = new Date(y, m - 1, d, hh, mm);
    const start = fmt(s0);
    const end = fmt(new Date(s0.getTime() + 75 * 60000)); // viewings last 75 minutes
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pietra Estates//EN', 'BEGIN:VEVENT', `UID:${v.reference}@pietra.estate`,
      `DTSTART:${start}`, `DTEND:${end}`, `SUMMARY:Private viewing · ${v.residence?.name}`, `LOCATION:${v.residence?.area}, California`,
      `DESCRIPTION:Reference ${v.reference}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
    a.download = `${v.reference}.ics`;
    a.click();
  };
  return (
    <div className="panel" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,220px) 1fr', gap: 22, alignItems: 'center' }}>
      {v.residence?.cover && <img src={v.residence.cover} alt="" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 14 }} />}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="eyebrow">Viewing {v.reference}</span>
          <span className={`badge ${v.status}`}>{statusLabel(v.status)}</span>
        </div>
        <h3 style={{ fontSize: 34, margin: '6px 0 2px' }}>{v.residence?.name}</h3>
        <div className="muted">{prettyDate(v.date)} · {v.slot} · {v.household} {v.household === 1 ? 'person' : 'people'}</div>
        {v.status !== 'cancelled' && (
          <div style={{ display: 'flex', gap: 6, margin: '16px 0' }}>
            {FLOW.map((s, i) => (
              <div key={s} style={{ flex: 1, borderTop: `3px solid ${i <= at ? 'var(--amber)' : 'var(--line)'}`, paddingTop: 6, fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: i <= at ? 'var(--ink)' : 'var(--mute)' }}>{statusLabel(s)}</div>
            ))}
          </div>
        )}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          {v.residence?.slug && <Link className="btn sm ghost" to={`/residences/${v.residence.slug}`}>Walk through again</Link>}
          {['requested', 'confirmed'].includes(v.status) && <button className="btn sm ghost" onClick={ics}>Add to calendar</button>}
          {onCancel && ['requested', 'confirmed'].includes(v.status) && <button className="btn sm ghost danger" onClick={() => onCancel(v)}>Cancel viewing</button>}
        </div>
      </div>
    </div>
  );
}

export default function ViewingPage() {
  const { reference } = useParams();
  const [qs] = useSearchParams();
  const nav = useNavigate();
  const toast = useToast();
  const [v, setV] = useState(null);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({ reference: reference || '', email: qs.get('email') || '' });
  const email = qs.get('email') || '';

  useEffect(() => {
    if (!reference) return;
    api(`/viewings/ref/${reference}?email=${encodeURIComponent(email)}`).then((d) => setV(d.viewing)).catch((e) => setErr(e.message));
  }, [reference, email]);

  const cancel = async (x) => {
    if (!window.confirm('Cancel this private viewing? The slot will be released.')) return;
    try {
      const d = await api(`/viewings/ref/${x.reference}/cancel`, { method: 'PATCH', body: { email } });
      setV({ ...x, status: d.viewing.status });
      toast('Viewing cancelled');
    } catch (e) { toast(e.message, { error: true }); }
  };

  return (
    <div className="page" style={{ maxWidth: 920 }}>
      {qs.get('new') && v ? (
        <>
          <div className="eyebrow">Requested</div>
          <h1>See you there.</h1>
          <p className="lead">Your slot is held. The listing agent will call {v.phone} to confirm. Keep your reference, <b>{v.reference}</b>, to manage the booking.</p>
        </>
      ) : (
        <>
          <div className="eyebrow">Clients</div>
          <h1>Manage a viewing</h1>
          <p className="lead">Enter your viewing reference and the email you booked with.</p>
        </>
      )}
      {!v && (
        <form className="panel form" onSubmit={(e) => { e.preventDefault(); nav(`/viewing/${form.reference.trim().toUpperCase()}?email=${encodeURIComponent(form.email.trim())}`); }}>
          <div className="two">
            <div className="field"><label>Reference</label><input required value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="PV-XXXXXXXX" /></div>
            <div className="field"><label>Email</label><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          </div>
          {err && <div className="err">{err}</div>}
          <button className="btn">Find my viewing</button>
        </form>
      )}
      {v && <ViewingCard v={v} onCancel={cancel} />}
    </div>
  );
}
