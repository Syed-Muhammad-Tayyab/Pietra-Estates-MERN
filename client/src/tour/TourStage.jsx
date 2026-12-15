// TourStage — one continuous camera through one or many residences.
// Developed by Syed Muhammad Tayyab
//
// Inside a house the rooms are linked: after looking around a room the camera turns
// left or right (a 3D turn) and the next room of the same house is right there.
// A short corridor only appears between houses: "Going towards the next residence".
import { useEffect, useMemo, useRef, useState } from 'react';
import { money, statusLabel } from '../api.js';
import { buildTimeline, cl, ease, lerp, ordinal, seg, soft } from './engine.js';

const SPEED = 0.34; // screens per second while playing (≈13 s a room)

// opacity for a local window [a, b, c, d] (fade in a→b, hold, fade out c→d)
const win = (t, [a, b, c, d]) => (t < a || t > d ? 0 : t < b ? (t - a) / (b - a) : t <= c ? 1 : d === c ? 1 : 1 - (t - c) / (d - c));
const fitContain = (a, vw, vh) => (vw / vh > a ? { w: vh * a, h: vh } : { w: vw, h: vw / a });

function grainTile() {
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 160;
    const g = c.getContext('2d');
    const d = g.createImageData(160, 160);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random() < 0.5 ? 0 : 255; // light and dark specks, no blend mode needed
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = (Math.random() * 22) | 0;
    }
    g.putImageData(d, 0, 0);
    return c.toDataURL();
  } catch { return ''; }
}

export default function TourStage({ buildings, renderFinal, renderBuildingCard }) {
  const grand = buildings.length > 1;
  const tl = useMemo(() => buildTimeline(buildings), [buildings]);
  const { shots, stops, total } = tl;
  const els = useRef({});
  const ovs = useRef([]);
  const track = useRef(null);
  const bar = useRef(null);
  const grain = useRef(null);
  const railRef = useRef(null);
  const aspects = useRef(new Map());
  const playing = useRef(false);
  const [isPlaying, setPlaying] = useState(false);
  const [hud, setHud] = useState({ shot: 0, stop: 0, past: false });
  const setPlay = (v) => { playing.current = v; setPlaying(v); };

  useEffect(() => {
    if (grain.current) grain.current.style.backgroundImage = `url(${grainTile()})`;
  }, []);

  // ---------- the camera ----------
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf, cur = 0, target = 0, last = performance.now(), lastShot = -1, lastStop = -1, lastPast = null, gt = 0;
    const top = () => track.current?.offsetTop || 0;
    const read = () => { target = cl((scrollY - top()) / innerHeight, 0, total); };
    const stopPlay = () => { if (playing.current) setPlay(false); };
    const key = (e) => {
      if (/input|textarea|select/i.test(e.target.tagName)) return;
      if (e.code === 'Space' && scrollY < top() + total * innerHeight) { e.preventDefault(); setPlay(!playing.current); return; }
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.code)) stopPlay();
    };
    addEventListener('scroll', read, { passive: true });
    addEventListener('wheel', stopPlay, { passive: true });
    addEventListener('touchstart', stopPlay, { passive: true });
    addEventListener('keydown', key);
    read();
    cur = target;

    const aspectOf = (src) => {
      if (!src) return 1.5;
      const m = aspects.current;
      if (!m.has(src)) {
        m.set(src, 1.5);
        const im = new Image();
        im.onload = () => m.set(src, im.naturalWidth / im.naturalHeight || 1.5);
        im.src = src;
      }
      return m.get(src);
    };
    const bg = (el, src) => { if (el && src && el.dataset.src !== src) { el.dataset.src = src; el.style.backgroundImage = `url("${src}")`; } };
    const size = (el, w, h, vw, vh) => {
      const k = `${w | 0}x${h | 0}`;
      if (el.dataset.k !== k) { el.dataset.k = k; Object.assign(el.style, { width: `${w}px`, height: `${h}px`, left: `${(vw - w) / 2}px`, top: `${(vh - h) / 2}px` }); }
    };
    const show = (el, on) => { const v = on ? 'visible' : 'hidden'; if (el.style.visibility !== v) el.style.visibility = v; };

    const frame = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const vw = innerWidth, vh = innerHeight;
      if (playing.current) {
        const next = Math.min(total, target + SPEED * dt);
        scrollTo(0, top() + next * vh);
        target = next;
        if (next >= total) setPlay(false);
      }
      cur += (target - cur) * (reduce ? 1 : 1 - Math.exp(-dt * (playing.current ? 12 : 4.6)));
      if (Math.abs(target - cur) < 0.0004) cur = target;
      const fx = !reduce;

      for (const s of shots) {
        const E = els.current[s.id];
        if (!E?.root) continue;
        if (cur > s.start - 10 && cur < s.end + 10) {
          bg(E.ph, s.image); bg(E.bd, s.image); bg(E.door, s.to); bg(E.revImg, s.to); bg(E.fa, s.from); bg(E.fb, s.to);
        }
        const tail = s.type === 'exterior' || (s.type === 'room' && s.exit === 'corridor') ? 0.5 : 0.03;
        const on = cur >= s.start - 0.02 && cur <= s.end + tail;
        show(E.root, on);
        if (!on) continue;
        const t = (cur - s.start) / s.dur;

        if (s.type === 'room' || s.type === 'exterior' || s.type === 'final') {
          const a = aspectOf(s.image);
          const { w, h } = fitContain(a, vw, vh);
          size(E.ph, w, h, vw, vh);
          const K = Math.max(vw / w, vh / h); // the scale that fills the screen
          let sc, px = 0, blur = 0, bright = 1, op = 1;
          let vy = 0; // −1 top … 1 bottom of the photo; eye level is a little below the middle
          if (s.type === 'room') {
            const d = s.dir;
            vy = cl((s.fy - 0.5) * 2, -0.3, 0.8);
            // 1 step in: the whole room · 2 hold · 3 walk in at eye level, drifting towards the room's side
            // 4 glide on to that side and look at it · 5 settle, facing the way the next room is
            if (t < 0.14) sc = lerp(K, 1, ease(seg(t, 0, 0.14)));
            else if (t < 0.34) sc = 1 + 0.02 * seg(t, 0.14, 0.34);
            else if (t < 0.6) sc = lerp(1.02, K * 1.12, soft(seg(t, 0.34, 0.6)));
            else if (t < 0.9) sc = lerp(K * 1.12, K * 1.18, soft(seg(t, 0.6, 0.9)));
            else sc = lerp(K * 1.18, K, ease(seg(t, 0.9, 1)));
            if (t < 0.34) px = 0;
            else if (t < 0.6) px = d * 0.35 * soft(seg(t, 0.34, 0.6));
            else px = d * lerp(0.35, 1, soft(seg(t, 0.6, 0.92)));
            if (s.exit !== 'link' && t > 0.9) px = d * lerp(1, 0.6, ease(seg(t, 0.9, 1)));
            if (s.first) op = soft(seg(t, 0, 0.08));
          } else if (s.type === 'exterior') {
            // a long look at the design: whole building → along the front → towards the entrance → walk up to the door
            const d = Math.sign(s.fx) || 1;
            vy = cl((s.fy - 0.5) * 2, -0.3, 0.8);
            if (t < 0.1) sc = s.bi === 0 ? 1 + 0.01 * seg(t, 0, 0.1) : lerp(K, 1.01, ease(seg(t, 0, 0.1)));
            else if (t < 0.42) sc = lerp(1.01, K * 1.08, soft(seg(t, 0.1, 0.42)));
            else if (t < 0.68) sc = lerp(K * 1.08, K * 1.22, soft(seg(t, 0.42, 0.68)));
            else sc = lerp(K * 1.22, K * 1.9, ease(seg(t, 0.68, 1)));
            if (t < 0.1) px = 0;
            else if (t < 0.42) px = -d * 0.8 * soft(seg(t, 0.1, 0.42));
            else if (t < 0.68) px = lerp(-d * 0.8, d * 0.8, soft(seg(t, 0.42, 0.68)));
            else px = lerp(d * 0.8, cl(s.fx * 1.5, -0.6, 0.6), ease(seg(t, 0.68, 0.95)));
            blur = seg(t, 0.88, 1) * 5;
            bright = 1 - seg(t, 0.84, 1) * 0.3;
          } else {
            sc = 1; bright = 1 - soft(seg(t, 0, 0.5)) * 0.55;
          }
          if (t > 1 && s.type !== 'final' && tail > 0.1) {                         // leaving towards a corridor or the first room
            const pt = seg(cur, s.end, s.end + tail);
            sc *= 1 + 0.4 * ease(pt);
            blur += pt * 8;
            op *= 1 - soft(pt);
          }
          const A = Math.max(0, (w * sc - vw) / 2) * 0.9;
          const x = -px * A;
          const y = -Math.max(0, (h * sc - vh) / 2) * vy; // stay at eye level, never drift up to the ceiling
          E.ph.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
          E.ph.style.filter = `${fx && blur > 0.2 ? `blur(${blur.toFixed(1)}px) ` : ''}brightness(${bright.toFixed(3)})`;
          E.root.style.opacity = op.toFixed(3);
          E.bd.style.opacity = (cl((K - sc) / Math.max(0.0001, K - 1)) * 0.9).toFixed(3);
        }

        if (s.type === 'link') {
          // turn left or right into the next room of the same house
          const e = ease(t), d = s.dir, half = vw / 2;
          const k = `${vw}x${vh}`;
          if (E.root.dataset.k !== k) {
            E.root.dataset.k = k;
            E.root.style.perspective = `${vw * 0.95}px`;
            E.fa.style.transform = `translateZ(${half}px)`;
            E.fb.style.transform = `rotateY(${d * 90}deg) translateZ(${half}px)`;
          }
          const fy0 = cl((s.fromY - 0.5) * 2, -0.3, 0.8), fy1 = cl((s.toY - 0.5) * 2, -0.3, 0.8);
          const pa = `${50 + 45 * d}% ${50 + 50 * fy0}%`, pb = `50% ${50 + 50 * fy1}%`;
          if (E.fa.style.backgroundPosition !== pa) E.fa.style.backgroundPosition = pa;
          if (E.fb.style.backgroundPosition !== pb) E.fb.style.backgroundPosition = pb;
          const back = 1 - 0.16 * Math.sin(Math.PI * e);
          E.cube.style.transform = `scale(${back.toFixed(4)}) translateZ(${-half}px) rotateY(${(-d * 90 * e).toFixed(3)}deg)`;
          E.sa.style.opacity = (0.55 * e).toFixed(3); // shade with opacity, not a filter: nothing repaints
          E.sb.style.opacity = (0.55 * (1 - e)).toFixed(3);
        }

        if (s.type === 'corridor') {
          const H = vh, W = Math.max(1.5 * H, vw * 0.9), p = 0.9 * H, L = 6.5 * H, near = 0.7 * p;
          const k = `${vw}x${vh}`;
          if (E.root.dataset.k !== k) {
            E.root.dataset.k = k;
            E.root.style.perspective = `${p}px`;
            const Lp = L + near, zc = (near - L) / 2;
            const put = (el, w, h, tf) => Object.assign(el.style, { width: `${w}px`, height: `${h}px`, marginLeft: `${-w / 2}px`, marginTop: `${-h / 2}px`, transform: tf });
            put(E.lw, Lp, H, `translate3d(${-W / 2}px,0,${zc}px) rotateY(90deg)`);
            put(E.rw, Lp, H, `translate3d(${W / 2}px,0,${zc}px) rotateY(-90deg)`);
            put(E.fl, W, Lp, `translate3d(0,${H / 2}px,${zc}px) rotateX(90deg)`);
            put(E.ce, W, Lp, `translate3d(0,${-H / 2}px,${zc}px) rotateX(-90deg)`);
            Object.assign(E.end.style, { width: `${W}px`, height: `${H}px`, marginLeft: `${-W / 2}px`, marginTop: `${-H / 2}px`, transform: `translate3d(0,0,${-L}px)` });
            Object.assign(E.door.style, { width: `${0.62 * H}px`, height: `${0.86 * H}px` });
            const unit = `${1.25 * H}px`;
            E.lw.style.backgroundSize = E.rw.style.backgroundSize = `${unit} 100%, ${unit} 100%, 100% 100%`;
            E.fl.style.backgroundSize = E.ce.style.backgroundSize = `100% ${unit}, 100% ${unit}, 100% 100%`;
          }
          const e = ease(seg(t, 0.04, 0.84));
          const walked = e * (L - p);
          const bob = Math.abs(Math.sin(e * Math.PI * 7)) * 0.006 * H, sway = Math.sin(e * Math.PI * 6) * 0.004 * H;
          E.cam.style.transform = `translate3d(${sway.toFixed(1)}px,${bob.toFixed(1)}px,${walked.toFixed(1)}px)`;
          E.root.style.opacity = soft(seg(t, 0, 0.16)).toFixed(3);
          // the doorway at the end opens onto the next house
          const r = ease(seg(t, 0.8, 1));
          E.rev.style.opacity = seg(t, 0.8, 0.84).toFixed(3);
          const dw = 0.31 * H, dh = 0.43 * H, dl = (vw - dw) / 2, dtop = 0.75 * H - dh;
          const ins = [dtop, vw - dl - dw, vh - 0.75 * H, dl].map((v) => (v * (1 - r)).toFixed(1));
          E.rev.style.clipPath = `inset(${ins[0]}px ${ins[1]}px ${ins[2]}px ${ins[3]}px round ${(8 * (1 - r)).toFixed(1)}px)`;
          const a = aspectOf(s.to);
          const sd = Math.max(dw / (a * 100), dh / 100), sf = Math.max(vw / (a * 100), vh / 100);
          const cy = dtop + dh / 2;
          E.revImg.style.transform = `translate3d(0,${((cy - vh / 2) * (1 - r)).toFixed(1)}px,0) scale(${lerp(sd / sf, 1, r).toFixed(4)})`;
        }
      }

      // words on screen
      for (const o of ovs.current) {
        if (!o?.el) continue;
        const s = shots[o.id];
        const t = (cur - s.start) / s.dur;
        const v = win(t, o.r);
        if (o.el.style.opacity !== v.toFixed(3)) o.el.style.opacity = v.toFixed(3);
        o.el.style.pointerEvents = v > 0.5 ? 'auto' : 'none';
        if (o.kind === 'rise') o.el.style.transform = `translate3d(0,${((1 - v) * 26).toFixed(1)}px,0)`;
        if (o.kind === 'title') { o.el.style.transform = `translate3d(0,${(-seg(t, 0.06, 0.2) * 140).toFixed(1)}px,0) scale(${(1 + seg(t, 0.06, 0.2) * 0.25).toFixed(3)})`; if (fx) o.el.style.filter = `blur(${(seg(t, 0.12, 0.2) * 8).toFixed(1)}px)`; }
      }

      // film grain: moved, never repainted
      if (grain.current && fx && (gt += dt) > 1 / 24) {
        gt = 0;
        grain.current.style.transform = `translate3d(${(Math.random() * -160) | 0}px,${(Math.random() * -160) | 0}px,0)`;
      }

      // HUD
      if (bar.current) bar.current.style.transform = `scaleX(${(cur / total).toFixed(4)})`;
      let si = 0;
      for (const s of shots) if (cur >= s.start - 0.001) si = s.id;
      let st = 0;
      stops.forEach((x, i) => { if (cur >= x.at - 0.05) st = i; });
      const past = scrollY > top() + total * vh + 20;
      if (si !== lastShot || st !== lastStop || past !== lastPast) {
        lastShot = si; lastStop = st; lastPast = past;
        setHud({ shot: si, stop: st, past });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('scroll', read);
      removeEventListener('wheel', stopPlay);
      removeEventListener('touchstart', stopPlay);
      removeEventListener('keydown', key);
    };
  }, [shots, stops, total]);

  // keep the active rail stop in view
  useEffect(() => {
    const R = railRef.current;
    const b = R?.children[hud.stop];
    if (b) R.scrollTo({ left: b.offsetLeft - R.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
  }, [hud.stop]);

  const goto = (at) => {
    setPlay(false);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: (track.current?.offsetTop || 0) + at * innerHeight, behavior: reduce ? 'auto' : 'smooth' });
  };
  ovs.current = [];
  els.current = {};
  const ov = (id, r, kind = 'fade') => (el) => { if (el) ovs.current.push({ el, id, r, kind }); };
  const reg = (id, k) => (el) => { if (el) (els.current[id] ||= {})[k] = el; };

  const s0 = shots[hud.shot] || shots[0];
  const cb = s0?.building;
  const roomsOf = (bi) => shots.filter((x) => x.type === 'room' && x.bi === bi).length;

  return (
    <>
      <div className="tstage" aria-hidden="true">
        {shots.map((s) => {
          if (s.type === 'room' || s.type === 'exterior' || s.type === 'final') {
            return (
              <div key={s.id} className="tshot" ref={reg(s.id, 'root')}>
                <div className="tbd" ref={reg(s.id, 'bd')} />
                <div className="tph" ref={reg(s.id, 'ph')} />
              </div>
            );
          }
          if (s.type === 'link') {
            return (
              <div key={s.id} className="tlink" ref={reg(s.id, 'root')}>
                <div className="cube" ref={reg(s.id, 'cube')}>
                  <div className={`face a ${s.dir > 0 ? 'edge-r' : 'edge-l'}`} ref={reg(s.id, 'fa')}><i ref={reg(s.id, 'sa')} /></div>
                  <div className={`face b ${s.dir > 0 ? 'edge-l' : 'edge-r'}`} ref={reg(s.id, 'fb')}><i ref={reg(s.id, 'sb')} /></div>
                </div>
              </div>
            );
          }
          if (s.type === 'corridor') {
            return (
              <div key={s.id} className="tcorr" ref={reg(s.id, 'root')}>
                <div className="cam" ref={reg(s.id, 'cam')}>
                  <div className="pl wall l" ref={reg(s.id, 'lw')} />
                  <div className="pl wall r" ref={reg(s.id, 'rw')} />
                  <div className="pl floor" ref={reg(s.id, 'fl')} />
                  <div className="pl ceil" ref={reg(s.id, 'ce')} />
                  <div className="pl endw" ref={reg(s.id, 'end')}><div className="door" ref={reg(s.id, 'door')} /></div>
                </div>
                <div className="haze" />
                <div className="treveal" ref={reg(s.id, 'rev')}><div className="img" ref={reg(s.id, 'revImg')} /></div>
              </div>
            );
          }
          return null;
        })}
        <div className="tshade" />
        <div className="tvig" />
        <div className="tgrain" ref={grain} />
      </div>

      {/* ---------- words on screen ---------- */}
      {shots.map((s) => {
        const b = s.building;
        if (s.type === 'exterior') {
          return (
            <div key={`o${s.id}`}>
              <section className="tov ttitle" ref={ov(s.id, s.bi === 0 ? [-1, -1, 0.08, 0.2] : [0.02, 0.06, 0.1, 0.2], 'title')}>
                {grand && <div className="eyebrow">{ordinal(s.bi)} residence · {s.bi + 1} of {s.count}</div>}
                <h1>{b.name}</h1>
                <p>{s.bi === 0 ? 'Scroll, or press Play, to walk through every room' : `${b.area}, ${b.region}`}</p>
              </section>
              <section className="tov tcard" ref={ov(s.id, [0.2, 0.26, 0.7, 0.8], 'rise')}>
                {['available', 'under-offer'].includes(b.status) ? <div className="live"><i />{grand ? `Residence ${s.bi + 1}` : 'Now showing'}</div> : <span className={`badge ${b.status}`}>{statusLabel(b.status)}</span>}
                <h3>{b.name}</h3>
                <div className="loc">{b.area}, {b.region}</div>
                <div className="tags" style={{ margin: '12px 0' }}><span>{b.beds} bed</span><span>{b.baths} bath</span><span>{(b.sqft || 0).toLocaleString('en-US')} sq ft</span></div>
                <div className="tsmall">{s.rooms} {s.rooms === 1 ? 'room' : 'rooms'} to walk through · {s.parts} {s.parts === 1 ? 'part' : 'parts'}</div>
                <div className="price-row" style={{ marginTop: 10 }}>
                  <b>{b.status === 'sold' ? 'Sold' : money(b.price)}</b>
                  {renderBuildingCard ? renderBuildingCard(b) : null}
                </div>
              </section>
              <section className="tov tside" ref={ov(s.id, [0.22, 0.3, 0.7, 0.8], 'rise')}>{b.headline}</section>
              <section className="tov tplaque" ref={ov(s.id, [0.74, 0.8, 0.95, 1.02])}>Stepping inside {b.name}</section>
            </div>
          );
        }
        if (s.type === 'corridor') {
          return (
            <section key={`o${s.id}`} className="tov tpart tnext" ref={ov(s.id, [0.14, 0.26, 0.72, 0.84], 'rise')}>
              <div className="eyebrow">{s.prevName} · finished</div>
              <h2>Going towards the next residence</h2>
              <p>{ordinal(s.bi)} residence · {b.name} · {b.area}</p>
            </section>
          );
        }
        if (s.type === 'link') {
          return (
            <div key={`o${s.id}`}>
              {s.part && (
                <section className="tov tpart" ref={ov(s.id, [0.2, 0.36, 0.8, 0.98], 'rise')}>
                  <div className="eyebrow">{b.name} · Part {s.part.index + 1} of {s.parts}</div>
                  <h2>{s.part.label}</h2>
                </section>
              )}
              <section className="tov tplaque" ref={ov(s.id, [0.05, 0.2, 0.85, 1])}>{s.dir > 0 ? 'Turning right' : 'Turning left'} · {s.next}</section>
            </div>
          );
        }
        if (s.type === 'room') {
          return (
            <section key={`o${s.id}`} className={`tov troom ${s.side}`} ref={ov(s.id, [0.16, 0.24, 0.8, 0.88], 'rise')}>
              <div className="eyebrow">Part {s.pi + 1} · {s.partLabel} · Room {s.ri + 1} of {s.rooms}</div>
              <h2>{s.room.name}</h2>
              <p>{s.room.text}</p>
              {!!s.room.specs?.length && <div className="spec">{s.room.specs.map((x) => <div key={x.label}><b>{x.value}</b>{x.label}</div>)}</div>}
            </section>
          );
        }
        if (s.type === 'final' && renderFinal) {
          return <section key={`o${s.id}`} className="tov tfinal" ref={ov(s.id, [0.3, 0.6, 9, 9])}>{renderFinal()}</section>;
        }
        return null;
      })}

      {/* ---------- HUD ---------- */}
      <div className={`thud${hud.past ? ' hide' : ''}`}>
        <div className="tbar"><i ref={bar} /></div>
        {cb && (
          <div className="twhere">
            <b>{grand ? `${s0.bi + 1} / ${buildings.length} · ` : ''}{cb.name}</b>
            <span>
              {s0.type === 'exterior' && 'The design, from outside'}
              {s0.type === 'corridor' && 'Going towards the next residence'}
              {s0.type === 'link' && 'Into the next room'}
              {s0.type === 'room' && `${s0.partLabel} · room ${s0.ri + 1} of ${roomsOf(s0.bi)}`}
              {s0.type === 'final' && 'End of the walk'}
            </span>
          </div>
        )}
      </div>
      <button className={`tplay${hud.past ? ' hide' : ''}`} onClick={() => setPlay(!isPlaying)} aria-label={isPlaying ? 'Pause the tour' : 'Play the tour'}>
        {isPlaying ? <svg viewBox="0 0 24 24" width="16" height="16"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" /></svg>
          : <svg viewBox="0 0 24 24" width="16" height="16"><path d="M7 4.5v15l13-7.5z" fill="currentColor" /></svg>}
        <span>{isPlaying ? 'Pause' : hud.shot === 0 ? 'Play the tour' : 'Play'}</span>
      </button>
      <nav className={`rail${hud.past ? ' hide' : ''}`} aria-label={grand ? 'Residences' : 'Rooms'} ref={railRef}>
        {stops.map((x, i) => <button key={x.label + i} className={i === hud.stop ? 'act' : ''} onClick={() => goto(x.at)}>{grand && x.label !== 'The end' ? `${x.bi + 1} · ${x.label}` : x.label}</button>)}
      </nav>

      <div className="ttrack" ref={track} style={{ height: `${(total + 1) * 100}vh` }} />
    </>
  );
}
