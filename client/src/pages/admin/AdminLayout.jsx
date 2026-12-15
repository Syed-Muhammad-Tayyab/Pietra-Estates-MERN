import { NavLink, Outlet } from 'react-router-dom';

const LINKS = [['/admin', 'Dashboard', true], ['/admin/residences', 'Residences'], ['/admin/viewings', 'Viewings'], ['/admin/leads', 'Leads'], ['/admin/users', 'Clients']];

export default function AdminLayout() {
  return (
    <div className="page admin">
      <nav className="aside" aria-label="Admin">
        <div className="eyebrow" style={{ padding: '0 16px 10px' }}>Agent desk</div>
        {LINKS.map(([to, label, end]) => <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>{label}</NavLink>)}
      </nav>
      <section><Outlet /></section>
    </div>
  );
}
