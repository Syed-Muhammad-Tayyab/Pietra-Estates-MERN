import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Icon } from './ui.jsx';

export default function Header() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [solid, setSolid] = useState(false);
  // Over the cinematic pages the header stays transparent until you scroll past the hero.
  const cinematic = pathname === '/' || /^\/residences\/[^/]+$/.test(pathname);

  useEffect(() => {
    const on = () => {
      const limit = pathname === '/' ? innerHeight * 0.85 : document.querySelector('.details')?.offsetTop - 80;
      setSolid(!cinematic || scrollY > (limit || innerHeight));
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, [pathname, cinematic]);

  return (
    <header className={`hdr${solid ? ' solid' : ''}`}>
      <Link to="/" className="brand">Pietra Estates<small>Developed by Syed Muhammad Tayyab</small></Link>
      <nav>
        <NavLink to="/residences" end>Residences</NavLink>
        <NavLink to="/tour">Grand tour</NavLink>
        <a href={`${import.meta.env.BASE_URL}#viewings`}>Private viewings</a>
        <a href={`${import.meta.env.BASE_URL}#costs`}>Every cost</a>
        {user?.role === 'admin' && <Link className="icon-btn" to="/admin" aria-label="Admin"><Icon.grid /></Link>}
        <Link className="icon-btn" to={user ? '/account' : '/login'} aria-label={user ? 'Account' : 'Sign in'}><Icon.user /></Link>
        <a className="pill" href={`${import.meta.env.BASE_URL}#viewings`}>Private viewing</a>
      </nav>
    </header>
  );
}
