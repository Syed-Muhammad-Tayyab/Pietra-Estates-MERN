import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, compressImage, money, statusLabel } from '../../api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { CATEGORY_LABELS } from '../../tour/engine.js';

const STATUSES = ['available', 'under-offer', 'sold', 'coming-soon'];
const blank = () => ({
  slug: '', name: '', area: '', region: 'California', headline: '', description: '', price: 0, status: 'available', featured: false, published: true,
  beds: 4, baths: 4, sqft: 4000, lotAcres: 0.5, yearBuilt: new Date().getFullYear(), architect: '', tags: '', cover: '', photoCredit: '',
  costs: { propertyTax: 0, hoa: 0, insurance: 0, maintenance: 0 }, rooms: [],
});

export default function Residences() {
  const [list, setList] = useState([]);
  const [edit, setEdit] = useState(null);
  const toast = useToast();
  const load = () => api('/residences?all=1').then((d) => setList(d.residences)).catch((e) => toast(e.message, { error: true }));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const quick = async (r, body, msg) => {
    try { await api(`/residences/${r._id}`, { method: 'PUT', body }); toast(msg); load(); } catch (e) { toast(e.message, { error: true }); }
  };
  const del = async (r) => {
    if (!window.confirm(`Delete ${r.name}? Viewings and leads keep their history.`)) return;
    try { await api(`/residences/${r._id}`, { method: 'DELETE' }); toast('Residence deleted'); load(); } catch (e) { toast(e.message, { error: true }); }
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
        <div><div className="eyebrow">Agent desk</div><h1>Residences</h1></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn ghost" onClick={async () => {
            if (!window.confirm('Put the nine original residences back? Your own residences are removed; viewings, leads and clients are kept.')) return;
            try { await api('/admin/reset-residences', { method: 'POST' }); toast('Original residences restored'); load(); } catch (e) { toast(e.message, { error: true }); }
          }}>Restore originals</button>
          <button className="btn" onClick={() => setEdit(blank())}>+ New residence</button>
        </div>
      </div>
      <div className="panel tw" style={{ marginTop: 22 }}>
        <table className="t">
          <thead><tr><th /><th>Residence</th><th>Price</th><th>Status</th><th>Rooms</th><th>Walks</th><th>Live</th><th /></tr></thead>
          <tbody>
            {list.map((r) => (
              <tr key={r._id}>
                <td><img className="thumb" src={r.cover} alt="" /></td>
                <td><Link to={`/residences/${r.slug}`} style={{ textDecoration: 'none' }}><b>{r.name}</b></Link>{r.featured && <span className="pillstat" style={{ marginLeft: 8, color: 'var(--amber)' }}>Featured</span>}<br /><small className="muted">{r.area}</small></td>
                <td>{money(r.price)}</td>
                <td>
                  <select className="inp" style={{ minHeight: 34, width: 150 }} value={r.status} onChange={(e) => quick(r, { status: e.target.value }, `${r.name} → ${statusLabel(e.target.value)}`)}>
                    {STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                  </select>
                </td>
                <td>{r.rooms.length}</td>
                <td>{r.views}</td>
                <td><button className="pillstat" style={{ background: 'none', cursor: 'pointer', color: r.published ? 'var(--ok)' : 'var(--mute)' }} onClick={() => quick(r, { published: !r.published }, r.published ? 'Hidden from the site' : 'Published')}>{r.published ? 'Live' : 'Hidden'}</button></td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn sm ghost" onClick={() => setEdit({ ...r, tags: r.tags.join(', ') })}>Edit</button>{' '}
                  <button className="btn sm ghost danger" onClick={() => del(r)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && <Editor initial={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} />}
    </>
  );
}

function Upload({ onDone, label = 'Upload photo' }) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const change = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const form = new FormData();
      form.append('image', await compressImage(file));
      const d = await api('/images', { method: 'POST', form });
      onDone(d.url);
    } catch (err) { toast(err.message, { error: true }); } finally { setBusy(false); e.target.value = ''; }
  };
  return <label className="btn sm ghost" style={{ cursor: 'pointer' }}>{busy ? 'Uploading…' : label}<input type="file" accept="image/*" hidden onChange={change} /></label>;
}

function Editor({ initial, onClose, onSaved }) {
  const [f, setF] = useState(initial);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const isNew = !f._id;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const setCost = (k) => (e) => setF({ ...f, costs: { ...f.costs, [k]: e.target.value } });
  // a new photo needs a new focus point: drop the old one (the tour measures new photos itself)
  const setRoom = (i, k, v) => setF({ ...f, rooms: f.rooms.map((r, j) => (j === i ? { ...r, [k]: v, ...(k === 'image' ? { focus: null } : {}) } : r)) });
  const move = (i, d) => {
    const rooms = [...f.rooms];
    const [x] = rooms.splice(i, 1);
    rooms.splice(i + d, 0, x);
    setF({ ...f, rooms });
  };

  const save = async (e) => {
    e.preventDefault();
    if (!f.cover) return setErr('Upload an exterior (cover) photo');
    if (f.rooms.some((r) => !r.image || !r.name)) return setErr('Every room needs a name and a photo');
    setErr('');
    setBusy(true);
    const num = (x) => Number(x) || 0;
    const body = {
      ...f,
      slug: (f.slug || f.name).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      price: num(f.price), beds: num(f.beds), baths: num(f.baths), sqft: num(f.sqft), lotAcres: num(f.lotAcres), yearBuilt: num(f.yearBuilt),
      tags: String(f.tags).split(',').map((t) => t.trim()).filter(Boolean),
      costs: Object.fromEntries(Object.entries(f.costs || {}).map(([k, v]) => [k, num(v)])),
      rooms: f.rooms.map((r) => ({ ...r, specs: (r.specs || []).filter((s) => s.value || s.label) })),
    };
    try {
      await api(isNew ? '/residences' : `/residences/${f._id}`, { method: isNew ? 'POST' : 'PUT', body });
      toast(isNew ? 'Residence created' : 'Residence saved');
      onSaved();
    } catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  };

  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="panel form" onSubmit={save}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 38 }}>{isNew ? 'New residence' : f.name}</h2>
          <button type="button" className="btn sm ghost" onClick={onClose}>Close</button>
        </div>
        <div className="two">
          <div className="field"><label>Name</label><input required value={f.name} onChange={set('name')} placeholder="Casa Pietra" /></div>
          <div className="field"><label>URL slug</label><input value={f.slug} onChange={set('slug')} placeholder="casa-pietra (auto from name)" /></div>
        </div>
        <div className="two">
          <div className="field"><label>Area</label><input required value={f.area} onChange={set('area')} placeholder="Laguna Beach" /></div>
          <div className="field"><label>Region</label><input value={f.region} onChange={set('region')} /></div>
        </div>
        <div className="field"><label>Headline</label><input value={f.headline} onChange={set('headline')} /></div>
        <div className="field"><label>Description</label><textarea value={f.description} onChange={set('description')} /></div>
        <div className="two">
          <div className="field"><label>Asking price (USD)</label><input type="number" min="0" value={f.price} onChange={set('price')} /></div>
          <div className="field"><label>Status</label><select value={f.status} onChange={set('status')}>{STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}</select></div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 10 }}>
          {[['beds', 'Beds'], ['baths', 'Baths'], ['sqft', 'Sq ft'], ['lotAcres', 'Acres'], ['yearBuilt', 'Built']].map(([k, l]) => (
            <div className="field" key={k}><label>{l}</label><input type="number" step="any" value={f[k]} onChange={set(k)} /></div>
          ))}
        </div>
        <div className="two">
          <div className="field"><label>Architect</label><input value={f.architect} onChange={set('architect')} /></div>
          <div className="field"><label>Tags (comma separated)</label><input value={f.tags} onChange={set('tags')} /></div>
        </div>
        <div className="eyebrow">Every cost · per year</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
          {[['propertyTax', 'Property tax'], ['hoa', 'Association'], ['insurance', 'Insurance'], ['maintenance', 'Upkeep']].map(([k, l]) => (
            <div className="field" key={k}><label>{l}</label><input type="number" min="0" value={f.costs?.[k] ?? 0} onChange={setCost(k)} /></div>
          ))}
        </div>

        <div className="eyebrow">Exterior plate (cover)</div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          {f.cover && <img src={f.cover} alt="" style={{ width: 200, height: 120, objectFit: 'cover', borderRadius: 12 }} />}
          <Upload onDone={(url) => setF((s) => ({ ...s, cover: url, coverFocus: null }))} label={f.cover ? 'Replace cover' : 'Upload cover'} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="eyebrow">Walkthrough rooms · one plate each · the tour groups them by type</div>
          <button type="button" className="btn sm ghost" onClick={() => setF({ ...f, rooms: [...f.rooms, { name: '', text: '', image: '', category: 'living', specs: [{ value: '', label: '' }, { value: '', label: '' }] }] })}>+ Add room</button>
        </div>
        {f.rooms.map((room, i) => (
          <div className="roomed" key={room._id || i}>
            <div style={{ display: 'grid', gap: 8 }}>
              {room.image ? <img src={room.image} alt="" /> : <div style={{ width: 150, height: 110, borderRadius: 10, border: '1px dashed var(--line)' }} />}
              <Upload onDone={(url) => setRoom(i, 'image', url)} label={room.image ? 'Replace' : 'Upload'} />
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="inp" placeholder="The Living Room" value={room.name} onChange={(e) => setRoom(i, 'name', e.target.value)} />
                <select className="inp" style={{ maxWidth: 170 }} value={room.category || 'living'} onChange={(e) => setRoom(i, 'category', e.target.value)} aria-label="Room type">
                  {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <button type="button" className="btn sm ghost" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                <button type="button" className="btn sm ghost" disabled={i === f.rooms.length - 1} onClick={() => move(i, 1)}>↓</button>
                <button type="button" className="btn sm ghost danger" onClick={() => setF({ ...f, rooms: f.rooms.filter((_, j) => j !== i) })}>✕</button>
              </div>
              <textarea className="inp" style={{ minHeight: 64, padding: 10 }} placeholder="One or two sentences in the house's voice." value={room.text} onChange={(e) => setRoom(i, 'text', e.target.value)} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6 }}>
                {[0, 1, 2].map((si) => (
                  <div key={si} style={{ display: 'flex', gap: 4 }}>
                    <input className="inp" style={{ minHeight: 36 }} placeholder="74 m²" value={room.specs?.[si]?.value || ''} onChange={(e) => {
                      const specs = [...(room.specs || [])]; while (specs.length <= si) specs.push({ value: '', label: '' });
                      setRoom(i, 'specs', specs.map((s, j) => (j === si ? { ...s, value: e.target.value } : s)));
                    }} />
                    <input className="inp" style={{ minHeight: 36 }} placeholder="Floor area" value={room.specs?.[si]?.label || ''} onChange={(e) => {
                      const specs = [...(room.specs || [])]; while (specs.length <= si) specs.push({ value: '', label: '' });
                      setRoom(i, 'specs', specs.map((s, j) => (j === si ? { ...s, label: e.target.value } : s)));
                    }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
        <div className="field"><label>Photo credit</label><input value={f.photoCredit} onChange={set('photoCredit')} /></div>
        <div style={{ display: 'flex', gap: 18 }}>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={f.featured} onChange={set('featured')} /> Featured on the home page</label>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={f.published} onChange={set('published')} /> Published</label>
        </div>
        {err && <div className="err">{err}</div>}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn amber" disabled={busy}>{busy ? 'Saving…' : 'Save residence'}</button>
        </div>
      </form>
    </div>
  );
}
