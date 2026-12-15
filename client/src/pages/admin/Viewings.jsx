import { useEffect, useState } from 'react';
import { api, prettyDate, statusLabel } from '../../api.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function Viewings() {
  const [rows, setRows] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [status, setStatus] = useState('');
  const [when, setWhen] = useState('upcoming');
  const [q, setQ] = useState('');
  const toast = useToast();

  const load = () => api(`/viewings?status=${status}&when=${when}&q=${encodeURIComponent(q)}`)
    .then((d) => { setRows(d.viewings); setStatuses(d.statuses); }).catch((e) => toast(e.message, { error: true }));
  useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t); }, [status, when, q]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = async (v, s) => {
    try { await api(`/viewings/${v._id}/status`, { method: 'PATCH', body: { status: s } }); toast(`${v.reference} → ${statusLabel(s)}`); load(); } catch (e) { toast(e.message, { error: true }); }
  };

  // group by date for a diary feel
  const groups = rows.reduce((m, v) => { (m[v.date] ||= []).push(v); return m; }, {});

  return (
    <>
      <div className="eyebrow">Agent desk</div>
      <h1>Viewings</h1>
      <p className="lead" style={{ marginBottom: 20 }}>Confirm requests by phone, then mark them here. Cancelling frees the slot for another household.</p>
      <div className="toolbar">
        <input className="inp" placeholder="Reference, name or email" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="inp" style={{ maxWidth: 180 }} value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{statuses.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}</select>
        <select className="inp" style={{ maxWidth: 160 }} value={when} onChange={(e) => setWhen(e.target.value)}><option value="upcoming">Upcoming</option><option value="">All dates</option></select>
      </div>
      {!rows.length && <div className="panel muted">No viewings match.</div>}
      {Object.entries(groups).map(([date, list]) => (
        <div key={date} className="panel tw" style={{ marginBottom: 14 }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>{prettyDate(date)}</div>
          <table className="t"><tbody>
            {list.map((v) => (
              <tr key={v._id}>
                <td style={{ width: 70 }}><b style={{ fontSize: 18 }}>{v.slot}</b></td>
                <td><b>{v.residence?.name}</b><br /><small className="muted">{v.reference}</small></td>
                <td>{v.name} · {v.household} ppl<br /><small className="muted">{v.email} · {v.phone}</small></td>
                <td style={{ maxWidth: 260 }}><small className="muted">{v.notes || '—'}</small></td>
                <td>
                  <select className="inp" style={{ minHeight: 34, width: 150 }} value={v.status} onChange={(e) => change(v, e.target.value)}>
                    {statuses.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody></table>
        </div>
      ))}
    </>
  );
}
