import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, statusLabel } from '../api.js';
import ResidenceCard from '../components/ResidenceCard.jsx';

export default function Residences() {
  const [qs, setQs] = useSearchParams();
  const [data, setData] = useState({ residences: [], areas: [], statuses: [] });
  const [loading, setLoading] = useState(true);
  const params = Object.fromEntries(qs.entries());

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api(`/residences?${qs.toString()}`).then(setData).catch(() => {}).finally(() => setLoading(false));
    }, 150);
    return () => clearTimeout(t);
  }, [qs]);

  const set = (k) => (e) => {
    const next = new URLSearchParams(qs);
    e.target.value ? next.set(k, e.target.value) : next.delete(k);
    setQs(next, { replace: true });
  };

  return (
    <div className="page" style={{ maxWidth: 1320 }}>
      <div className="eyebrow">The collection</div>
      <h1>Residences</h1>
      <p className="lead">Architect-led homes on the California coast. Filter by place, size and status, then walk through any of them room by room.</p>
      <div className="filters">
        <input className="inp" placeholder="Search name, architect, feature…" value={params.q || ''} onChange={set('q')} />
        <select className="inp" value={params.area || ''} onChange={set('area')}>
          <option value="">All places</option>{data.areas.map((a) => <option key={a}>{a}</option>)}
        </select>
        <select className="inp" value={params.status || ''} onChange={set('status')}>
          <option value="">Any status</option>{data.statuses.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
        <select className="inp" value={params.beds || ''} onChange={set('beds')}>
          <option value="">Any size</option>{[3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}+ bedrooms</option>)}
        </select>
        <select className="inp" value={params.max || ''} onChange={set('max')}>
          <option value="">Any price</option>{[5e6, 8e6, 10e6, 15e6].map((n) => <option key={n} value={n}>Up to ${n / 1e6}M</option>)}
        </select>
        <select className="inp" value={params.sort || ''} onChange={set('sort')}>
          <option value="">Featured first</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="new">Newest</option>
        </select>
      </div>
      {!loading && !data.residences.length && <div className="empty">No residences match these filters yet.</div>}
      <div className="grid" style={{ opacity: loading ? 0.5 : 1, transition: 'opacity .3s' }}>
        {data.residences.map((r) => <ResidenceCard key={r._id} r={r} />)}
      </div>
    </div>
  );
}
