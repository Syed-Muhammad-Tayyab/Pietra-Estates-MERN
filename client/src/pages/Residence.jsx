import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api, money, statusLabel } from '../api.js';
import { SaveButton } from '../components/ui.jsx';
import { BookingPanel, EnquiryForm, FactSheetForm, InterestForm } from '../components/Booking.jsx';
import TourStage from '../tour/TourStage.jsx';
import { orderRooms } from '../tour/engine.js';

export default function Residence() {
  const { slug } = useParams();
  const { hash } = useLocation();
  const [r, setR] = useState(null);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('book');

  useEffect(() => {
    let retry;
    setR(null);
    const load = () =>
      api(`/residences/${slug}`)
        .then((d) => setR(d.residence))
        .catch((e) => {
          setErr(e.message);
          if ([0, 502, 504].includes(e.status)) retry = setTimeout(load, 2500); // API still starting
        });
    load();
    return () => clearTimeout(retry);
  }, [slug]);

  const bookable = r && ['available', 'under-offer'].includes(r.status);

  const buildings = useMemo(() => (r ? [r] : []), [r]);

  // Deep links: #book, #costs, #factsheet
  useEffect(() => {
    if (!r || !hash) return;
    const map = { '#book': 'book', '#enquire': 'ask', '#factsheet': 'sheet' };
    if (map[hash]) setTab(map[hash]);
    const t = setTimeout(() => {
      const el = document.querySelector(hash === '#costs' ? '#costs' : '#book');
      if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 90 });
    }, 300);
    return () => clearTimeout(t);
  }, [r, hash]);

  if (!r) {
    return (
      <div className="page" style={{ textAlign: 'center', paddingTop: 200 }}>
        <p className="muted">{err || 'Opening the house…'}</p>
        {err && <Link className="btn ghost" to="/residences">Back to the residences</Link>}
      </div>
    );
  }

  const toBook = (which = 'book') => {
    setTab(which);
    const el = document.querySelector('#book');
    if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' });
  };
  const c = r.costs || {};
  const total = (c.propertyTax || 0) + (c.hoa || 0) + (c.insurance || 0) + (c.maintenance || 0);

  return (
    <>
      <TourStage
        buildings={buildings}
        renderBuildingCard={() => (
          <a href="#book" onClick={(e) => { e.preventDefault(); toBook(bookable ? 'book' : 'ask'); }}>{bookable ? 'Book a viewing →' : 'Enquire →'}</a>
        )}
        renderFinal={() => (
          <>
            {bookable && <>
              <h2>See it in person.</h2>
              <p>Viewings are by appointment, one household at a time.</p>
              <button className="btn" onClick={() => toBook('book')}>Book a private viewing</button>
              <button className="btn ghost" onClick={() => toBook('sheet')}>Download fact sheet</button>
            </>}
            {r.status === 'coming-soon' && <>
              <h2>Not yet public.</h2>
              <p>{r.name} will be shown privately to the list before it goes public.</p>
              <button className="btn" onClick={() => toBook('book')}>Join the private list</button>
            </>}
            {r.status === 'sold' && <>
              <h2>This one found its owners.</h2>
              <p>{r.name} has sold. Similar homes are shown privately to our list first.</p>
              <Link className="btn" to="/residences?status=available">Available residences</Link>
              <button className="btn ghost" onClick={() => toBook('ask')}>Ask the agent</button>
            </>}
            <p style={{ marginTop: 18 }}><Link to="/tour" style={{ color: 'var(--amber)' }}>Or walk through all nine residences in one tour →</Link></p>
          </>
        )}
      />

      <section className="details">
        <div className="inner">
          <div>
            <div className="eyebrow">{r.area} · {r.region}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: 'clamp(46px,6vw,84px)', lineHeight: 0.95 }}>{r.name}</h2>
              <span className={`badge ${r.status}`}>{statusLabel(r.status)}</span>
              <SaveButton residence={r} />
            </div>
            <p style={{ fontSize: 18, color: 'var(--dim)', margin: '12px 0 0' }}>{r.headline}</p>
            <div className="keyfacts">
              <div><b>{r.beds}</b><span>Bedrooms</span></div>
              <div><b>{r.baths}</b><span>Bathrooms</span></div>
              <div><b>{r.sqft.toLocaleString('en-US')}</b><span>Sq ft</span></div>
              <div><b>{r.lotAcres || '—'}</b><span>Acres</span></div>
              <div><b>{r.yearBuilt || '—'}</b><span>Built</span></div>
            </div>
            <p style={{ lineHeight: 1.8 }}>{r.description}</p>
            <div className="tags">{r.tags.map((t) => <span key={t}>{t}</span>)}{r.architect && <span>Architect · {r.architect}</span>}</div>
            <div className="gallery">
              {[r.cover, ...orderRooms(r.rooms).map((x) => x.image)].map((src) => <img key={src} src={src} alt="" loading="lazy" />)}
            </div>
            <div id="costs" style={{ marginTop: 40 }}>
              <div className="eyebrow">Every cost on the table · per year</div>
              <div className="ledger" style={{ marginTop: 12 }}>
                <div><span>Asking price</span><span>{r.status === 'sold' ? 'Sold' : money(r.price)}</span></div>
                <div><span>Property tax (est.)</span><span>{money(c.propertyTax)}</span></div>
                <div><span>Association</span><span>{c.hoa ? money(c.hoa) : '—'}</span></div>
                <div><span>Insurance (est.)</span><span>{money(c.insurance)}</span></div>
                <div><span>Upkeep (est.)</span><span>{money(c.maintenance)}</span></div>
                <div><span>Running cost · about {money(total / 12)} a month</span><span>{money(total)}</span></div>
              </div>
            </div>
            {r.photoCredit && <p className="muted" style={{ fontSize: 12, marginTop: 18 }}>{r.photoCredit}</p>}
          </div>

          <div className="sticky" id="book">
            <div className="panel">
              <div className="tabs">
                <button className={tab === 'book' ? 'on' : ''} onClick={() => setTab('book')}>{bookable ? 'Private viewing' : r.status === 'coming-soon' ? 'Private list' : 'Status'}</button>
                <button className={tab === 'ask' ? 'on' : ''} onClick={() => setTab('ask')}>Ask the agent</button>
                <button className={tab === 'sheet' ? 'on' : ''} onClick={() => setTab('sheet')}>Fact sheet</button>
              </div>
              {tab === 'book' && bookable && <BookingPanel residence={r} />}
              {tab === 'book' && r.status === 'coming-soon' && <>
                <h3 style={{ fontSize: 30 }}>Be first through the door.</h3>
                <p className="muted">Private-list members see {r.name} before it goes public.</p>
                <InterestForm residence={r} />
              </>}
              {tab === 'book' && r.status === 'sold' && <>
                <h3 style={{ fontSize: 30 }}>{r.name} has sold.</h3>
                <p className="muted">Viewings are closed. Ask the agent about similar homes coming to market.</p>
                <Link className="btn ghost" to="/residences?status=available">See available residences</Link>
              </>}
              {tab === 'ask' && <EnquiryForm residence={r} />}
              {tab === 'sheet' && <>
                <p className="muted" style={{ marginTop: 0 }}>A one-page PDF with the photographs, key facts, the room-by-room notes and the full annual cost breakdown.</p>
                <FactSheetForm residence={r} />
              </>}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
