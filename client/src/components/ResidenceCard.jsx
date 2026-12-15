import { Link } from 'react-router-dom';
import { money, statusLabel } from '../api.js';
import { SaveButton } from './ui.jsx';

export default function ResidenceCard({ r }) {
  return (
    <Link to={`/residences/${r.slug}`} className={`rcard ${r.status}`}>
      <div className="ph">
        <img src={r.cover} alt={r.name} loading="lazy" />
        <span className={`badge ${r.status}`}>{statusLabel(r.status)}</span>
        <SaveButton residence={r} />
        <div className="over">
          <h3>{r.name}</h3>
          <div className="loc">{r.area}, {r.region}</div>
        </div>
      </div>
      <div className="body">
        <div className="facts">
          <span><b>{r.beds}</b> bed</span>
          <span><b>{r.baths}</b> bath</span>
          <span><b>{r.sqft.toLocaleString('en-US')}</b> sq ft</span>
        </div>
        <div className="foot">
          <b>{r.status === 'sold' ? 'Sold' : money(r.price)}</b>
          <span>{r.status === 'coming-soon' ? 'Join the private list →' : 'Walk through →'}</span>
        </div>
      </div>
    </Link>
  );
}
