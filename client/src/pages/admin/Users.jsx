import { useEffect, useState } from 'react';
import { api, fmtDate } from '../../api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function Users() {
  const [users, setUsers] = useState([]);
  const { user: me } = useAuth();
  const toast = useToast();
  const load = () => api('/admin/users').then((d) => setUsers(d.users)).catch((e) => toast(e.message, { error: true }));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const role = async (u) => { try { await api(`/admin/users/${u._id}/role`, { method: 'PATCH', body: { role: u.role === 'admin' ? 'client' : 'admin' } }); load(); } catch (e) { toast(e.message, { error: true }); } };
  const del = async (u) => { if (!window.confirm(`Delete ${u.email}?`)) return; try { await api(`/admin/users/${u._id}`, { method: 'DELETE' }); load(); } catch (e) { toast(e.message, { error: true }); } };

  return (
    <>
      <div className="eyebrow">Agent desk</div>
      <h1 style={{ marginBottom: 20 }}>Clients</h1>
      <div className="panel tw">
        <table className="t">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Viewings</th><th>Saved</th><th>Joined</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td><td>{u.email}</td>
                <td><span className="pillstat" style={{ color: u.role === 'admin' ? 'var(--amber)' : undefined }}>{u.role === 'admin' ? 'Agent' : 'Client'}</span></td>
                <td>{u.viewings}</td><td>{u.saved}</td><td><small className="muted">{fmtDate(u.createdAt)}</small></td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  {String(u._id) !== String(me.id) && <>
                    <button className="btn sm ghost" onClick={() => role(u)}>{u.role === 'admin' ? 'Make client' : 'Make agent'}</button>{' '}
                    <button className="btn sm ghost danger" onClick={() => del(u)}>Delete</button>
                  </>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
