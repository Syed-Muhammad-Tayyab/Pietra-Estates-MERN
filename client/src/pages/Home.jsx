import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api, money } from '../api.js';
import ResidenceCard from '../components/ResidenceCard.jsx';
import { InterestForm } from '../components/Booking.jsx';

export default function Home() {
  const [featured, setFeatured] = useState(null);
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');
  const plate = useRef(null);
  const { hash } = useLocation();

  useEffect(() => {
    let retry;
    const load = () =>
      Promise.all([api('/residences/featured'), api('/residences')])
        .then(([f, l]) => { setFeatured(f.residence); setList(l.residences); setErr(''); })
        .catch((e) => {
          setErr(e.message);
          if ([0, 502, 504].includes(e.status)) retry = setTimeout(load, 2500); // API still starting
        });
    load();
    return () => clearTimeout(retry);
  }, []);

  useEffect(() => {
    if (hash && list.length) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 200);
  }, [hash, list.length]);

  // Pointer parallax on the hero plate, like the original template
  useEffect(() => {
    let raf, mx = 0, my = 0, sx = 0, sy = 0;
    const move = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    const tick = () => {
      sx += (mx - sx) * 0.05; sy += (my - sy) * 0.05;
      if (plate.current) plate.current.style.translate = `${-sx * 30}px ${-sy * 18 + scrollY * 0.25}px`;
      raf = requestAnimationFrame(tick);
    };
    addEventListener('pointermove', move);
    tick();
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);

  const f = featured;
  const bookable = list.filter((r) => ['available', 'under-offer'].includes(r.status));
  const c = f?.costs || {};
  const total = (c.propertyTax || 0) + (c.hoa || 0) + (c.insurance || 0) + (c.maintenance || 0);

  return (
    <>
      <section className="hero">
        <div className="plate" ref={plate} style={{ backgroundImage: f ? `url(${f.cover})` : undefined }} />
        <div className="shade" />
        {f && (
          <>
            <div className="card">
              <div className="live"><i />Now showing</div>
              <h3>{f.name}</h3>
              <div className="loc">{f.area}, {f.region}</div>
              <div className="tags" style={{ margin: '12px 0 0' }}><span>{f.beds} bed</span><span>{f.baths} bath</span><span>{f.sqft.toLocaleString('en-US')} sq ft</span></div>
              <div className="price-row"><b>{money(f.price)}</b><Link to={`/residences/${f.slug}`}>Walk through →</Link></div>
            </div>
            <div className="side">
              Architect-led homes on the California coast, shown privately with every cost on the table before you fall for the view.
              <br /><Link to="/tour">Take the grand tour →</Link>
              <br /><Link to="/residences">Explore residences →</Link>
            </div>
            <div className="title">
              <h1>{f.name.toUpperCase()}</h1>
              <p>{f.headline}</p>
            </div>
          </>
        )}
        {!f && <div className="title"><h1>PIETRA</h1><p>{err || 'Opening the house…'}</p>{err && <p><button className="btn ghost sm" onClick={() => window.location.reload()}>Try again</button></p>}</div>}
        <div className="scrollcue" />
      </section>

      <section className="sec" id="residences">
        <div className="sec-h">
          <div><div className="eyebrow">The collection</div><h2>Residences</h2></div>
          <p>{list.length} homes from Laguna Beach to Palm Springs, and one island. Walk through each one room by room before you ask to see it.</p>
        </div>
        <div className="grid">{list.map((r) => <ResidenceCard key={r._id} r={r} />)}</div>
        <div style={{ textAlign: 'center', marginTop: 34, display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link className="btn" to="/tour">Walk all {list.length} in one grand tour</Link>
          <Link className="btn ghost" to="/residences">Filter the collection</Link>
        </div>
      </section>

      <section className="sec" id="viewings">
        <div className="sec-h">
          <div><div className="eyebrow">By appointment</div><h2>Private viewings</h2></div>
          <p>Every house is shown to one household at a time, never in an open house. Pick a slot online and it's yours. No one else can take it.</p>
        </div>
        <div className="steps">
          <div className="step"><b>01</b><h3>Walk it first</h3><p>Scroll through each residence room by room, with floor areas, ceilings and aspect for every space.</p></div>
          <div className="step"><b>02</b><h3>Hold a slot</h3><p>Choose a day and one of five 75-minute appointments. The slot is held for you the moment you book.</p></div>
          <div className="step"><b>03</b><h3>See it in person</h3><p>The listing agent confirms by phone. Manage or cancel any time with your viewing reference.</p></div>
        </div>
        <div className="tags" style={{ marginTop: 26, justifyContent: 'center' }}>
          {bookable.map((r) => <Link key={r._id} to={`/residences/${r.slug}#book`} className="pill" style={{ fontSize: 13 }}>Book {r.name}</Link>)}
        </div>
      </section>

      {f && (
        <section className="sec" id="costs">
          <div className="band">
            <div>
              <div className="eyebrow">Before you fall for the view</div>
              <h2>Every cost on the table.</h2>
              <p className="muted" style={{ maxWidth: 440 }}>
                Each listing shows its estimated property tax, association fees, insurance and upkeep up front, and every
                residence has a downloadable PDF fact sheet with the full breakdown.
              </p>
              <Link className="btn" to={`/residences/${f.slug}#costs`}>See {f.name}&apos;s numbers</Link>
            </div>
            <div className="ledger">
              <div><span>{f.name} · asking</span><span>{money(f.price)}</span></div>
              <div><span>Property tax / yr</span><span>{money(c.propertyTax)}</span></div>
              <div><span>Association / yr</span><span>{c.hoa ? money(c.hoa) : '—'}</span></div>
              <div><span>Insurance / yr</span><span>{money(c.insurance)}</span></div>
              <div><span>Upkeep / yr</span><span>{money(c.maintenance)}</span></div>
              <div><span>Running cost / yr</span><span>{money(total)}</span></div>
            </div>
          </div>
        </section>
      )}

      <section className="sec" style={{ paddingTop: 30 }}>
        <div className="band" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <div className="eyebrow">Off-market first</div>
            <h2>The private list.</h2>
            <p className="muted">New residences are shown to the list a fortnight before they appear here.</p>
          </div>
          <InterestForm />
        </div>
      </section>
    </>
  );
}
