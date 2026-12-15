// The grand tour — every residence, one continuous walk. Developed by Syed Muhammad Tayyab
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import TourStage from '../tour/TourStage.jsx';

export default function Tour() {
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    let retry;
    const load = () =>
      api('/residences')
        .then((d) => setList(d.residences.filter((r) => r.rooms?.length)))
        .catch((e) => {
          setErr(e.message);
          if ([0, 502, 504].includes(e.status)) retry = setTimeout(load, 2500);
        });
    load();
    return () => clearTimeout(retry);
  }, []);

  useEffect(() => { document.title = 'The grand tour · Pietra Estates'; }, []);

  if (!list) {
    return (
      <div className="page" style={{ textAlign: 'center', paddingTop: 200 }}>
        <p className="muted">{err || 'Opening the first house…'}</p>
        {err && <button className="btn ghost sm" onClick={() => window.location.reload()}>Try again</button>}
      </div>
    );
  }
  if (!list.length) return <div className="page" style={{ textAlign: 'center', paddingTop: 200 }}><p className="muted">No residences to show yet.</p></div>;

  return (
    <>
      <TourStage
        buildings={list}
        renderBuildingCard={(b) => <Link to={`/residences/${b.slug}`}>Details →</Link>}
        renderFinal={() => (
          <>
            <div className="eyebrow" style={{ color: 'var(--amber)' }}>End of the grand tour</div>
            <h2>{list.length} residences, {list.reduce((n, r) => n + r.rooms.length, 0)} rooms.</h2>
            <p>Pick the one you keep thinking about, and see it in person.</p>
            <Link className="btn" to="/residences">Choose a residence</Link>
            <button className="btn ghost" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>Walk it again</button>
          </>
        )}
      />
      <section className="details">
        <div className="inner" style={{ display: 'block' }}>
          <div className="eyebrow">On this tour</div>
          <h2 style={{ fontSize: 'clamp(40px,5vw,64px)', margin: '6px 0 24px' }}>Every building, in order</h2>
          <div className="tourlist">
            {list.map((r, i) => (
              <Link key={r._id} to={`/residences/${r.slug}`} className="tl">
                <img src={r.cover} alt="" loading="lazy" />
                <div>
                  <small>Building {i + 1}</small>
                  <b>{r.name}</b>
                  <span>{r.area} · {r.rooms.length} {r.rooms.length === 1 ? 'room' : 'rooms'}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
