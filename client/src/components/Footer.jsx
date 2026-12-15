import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="ftr">
      <div className="inner">
        <div>
          <div className="brand" style={{ fontSize: 28 }}>Pietra Estates</div>
          <p className="muted" style={{ maxWidth: 380, fontSize: 14 }}>
            Architect-led homes on the California coast, shown privately with every cost on the table before you fall for the view.
          </p>
        </div>
        <div>
          <h4>Residences</h4>
          <Link to="/residences?area=Laguna Beach">Laguna Beach</Link>
          <Link to="/residences?area=Malibu">Malibu</Link>
          <Link to="/residences?area=Montecito">Montecito</Link>
          <Link to="/residences?status=coming-soon">Coming soon</Link>
        </div>
        <div>
          <h4>Clients</h4>
          <Link to="/viewing">Manage a viewing</Link>
          <Link to="/account">Saved residences</Link>
          <Link to="/login">Sign in</Link>
        </div>
      </div>
      <div className="base">
        <span><strong>Pietra Estates</strong> — Laguna Beach · Malibu · Big Sur</span>
        <span>Developed by <strong>Syed Muhammad Tayyab</strong> · Concept build, 2026</span>
      </div>
    </footer>
  );
}
