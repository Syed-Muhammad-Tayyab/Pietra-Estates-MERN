import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, prettyDate, short, statusLabel } from '../../api.js';

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [err, setErr] = useState('');
  const [health, setHealth] = useState(null);
  useEffect(() => {
    api('/admin/stats').then(setS).catch((e) => setErr(e.message));
    api('/health').then(setHealth).catch(() => {});
  }, []);
  const STORE = { mongodb: 'MongoDB', file: 'Local data file (server/data/db.json)', memory: 'Temporary memory' };
  if (err) return <div className="err">{err}</div>;
  if (!s) return <p className="muted">Loading the desk…</p>;
  const maxV = Math.max(1, ...s.viewingsPerResidence.map((x) => x.n));

  return (
    <>
      <div className="eyebrow">Agent desk</div>
      <h1 style={{ marginBottom: 18 }}>Dashboard</h1>
      {health && (
        <div className={health.warning ? 'err' : 'ok'} style={{ marginBottom: 20 }}>
          Database: <b>{STORE[health.store] || health.store}</b>{health.warning ? ` — ${health.warning}` : ' — all changes are saved.'}
        </div>
      )}
      <div className="kpis">
        <div className="kpi hl"><small>Portfolio on market</small><b>{short(s.portfolioValue)}</b></div>
        <div className="kpi"><small>Upcoming viewings</small><b>{s.upcoming}</b></div>
        <div className="kpi"><small>Awaiting confirmation</small><b>{s.requested}</b></div>
        <div className="kpi"><small>Open leads</small><b>{s.leadsOpen}</b></div>
        <div className="kpi"><small>Residences</small><b>{s.residences}</b></div>
        <div className="kpi"><small>Clients</small><b>{s.users}</b></div>
      </div>
      <div className="cols">
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><div className="eyebrow">Next viewings</div><Link to="/admin/viewings" style={{ color: 'var(--amber)', fontSize: 13 }}>All →</Link></div>
          {!s.nextViewings.length && <p className="muted">No upcoming viewings yet.</p>}
          <table className="t"><tbody>
            {s.nextViewings.map((v) => (
              <tr key={v._id}>
                <td><b>{prettyDate(v.date, { weekday: 'short', day: 'numeric', month: 'short' })}</b><br /><small className="muted">{v.slot}</small></td>
                <td>{v.residence?.name}<br /><small className="muted">{v.name} · {v.household} ppl</small></td>
                <td><span className={`badge ${v.status}`}>{statusLabel(v.status)}</span></td>
              </tr>
            ))}
          </tbody></table>
        </div>
        <div style={{ display: 'grid', gap: 18 }}>
          <div className="panel">
            <div className="eyebrow" style={{ marginBottom: 12 }}>Viewings per residence</div>
            <div className="bars">
              {s.viewingsPerResidence.map((x) => <div className="bar" key={x.name}><span>{x.name}</span><i style={{ width: `${(x.n / maxV) * 100}%` }} /><b>{x.n}</b></div>)}
              {!s.viewingsPerResidence.length && <p className="muted">Bookings will chart here.</p>}
            </div>
          </div>
          <div className="panel">
            <div className="eyebrow" style={{ marginBottom: 10 }}>Most-walked residences</div>
            {s.topViewed.map((r) => (
              <div key={r._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--line2)', fontSize: 14 }}>
                <Link to={`/residences/${r.slug}`} style={{ textDecoration: 'none' }}>{r.name}</Link>
                <span className="muted">{r.views} walkthroughs</span>
              </div>
            ))}
            <div className="eyebrow" style={{ margin: '18px 0 8px' }}>Leads by type</div>
            <div className="tags">
              {['enquiry', 'factsheet', 'interest'].map((t) => <span key={t}>{t} · {s.leadsByType[t] || 0}</span>)}
            </div>
            <div className="eyebrow" style={{ margin: '18px 0 8px' }}>Residences by status</div>
            <div className="tags">{Object.entries(s.byStatus).map(([k, v]) => <span key={k} className={`badge ${k}`}>{statusLabel(k)} · {v}</span>)}</div>
          </div>
        </div>
      </div>
    </>
  );
}
