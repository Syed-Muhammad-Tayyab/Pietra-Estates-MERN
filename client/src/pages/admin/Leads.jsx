import { useEffect, useState } from 'react';
import { api, fmtDate } from '../../api.js';
import { useToast } from '../../context/ToastContext.jsx';

const LABEL = { enquiry: 'Enquiry', factsheet: 'Fact sheet', interest: 'Private list' };

export default function Leads() {
  const [rows, setRows] = useState([]);
  const [type, setType] = useState('');
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const load = () => api(`/leads?type=${type}${open ? '&open=1' : ''}`).then((d) => setRows(d.leads)).catch((e) => toast(e.message, { error: true }));
  useEffect(() => { load(); }, [type, open]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = async (l) => { await api(`/leads/${l._id}`, { method: 'PATCH', body: { handled: !l.handled } }); load(); };
  const del = async (l) => { if (window.confirm('Delete this lead?')) { await api(`/leads/${l._id}`, { method: 'DELETE' }); load(); } };
  const csv = () => {
    const out = ['type,residence,name,email,phone,message,handled,created', ...rows.map((l) => [l.type, l.residence?.name || '', l.name, l.email, l.phone, `"${(l.message || '').replace(/"/g, '""')}"`, l.handled, l.createdAt].join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([out], { type: 'text/csv' }));
    a.download = 'pietra-leads.csv';
    a.click();
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
        <div><div className="eyebrow">Agent desk</div><h1>Leads</h1></div>
        <button className="btn ghost" onClick={csv} disabled={!rows.length}>Export CSV</button>
      </div>
      <div className="toolbar" style={{ marginTop: 20 }}>
        <select className="inp" style={{ maxWidth: 200 }} value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>{Object.entries(LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}><input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} /> Open only</label>
      </div>
      <div className="panel tw">
        <table className="t">
          <thead><tr><th>Type</th><th>Residence</th><th>From</th><th>Message</th><th>Received</th><th /></tr></thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l._id} style={{ opacity: l.handled ? 0.55 : 1 }}>
                <td><span className="pillstat">{LABEL[l.type]}</span></td>
                <td>{l.residence?.name || '—'}</td>
                <td>{l.name || '—'}<br /><small className="muted">{l.email}</small></td>
                <td style={{ maxWidth: 320 }}><small>{l.message || '—'}</small></td>
                <td><small className="muted">{fmtDate(l.createdAt)}</small></td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn sm ghost" onClick={() => toggle(l)}>{l.handled ? 'Reopen' : 'Mark handled'}</button>{' '}
                  <button className="btn sm ghost danger" onClick={() => del(l)}>Delete</button>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="muted">No leads yet. Enquiries, fact-sheet downloads and private-list sign-ups land here.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
