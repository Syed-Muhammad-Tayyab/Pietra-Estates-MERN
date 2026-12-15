import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page" style={{ textAlign: 'center', paddingTop: 220 }}>
      <div className="eyebrow">404</div>
      <h1>This door is closed.</h1>
      <p className="lead" style={{ margin: '14px auto 30px' }}>The page you were looking for isn&apos;t part of the house.</p>
      <Link className="btn" to="/residences">Back to the residences</Link>
    </div>
  );
}
