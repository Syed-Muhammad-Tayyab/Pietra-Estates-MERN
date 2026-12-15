# Changelog

All notable changes to **Pietra Estates** are listed here.

## [5.0.0] — 2026-12-15

### Changed — the camera looks at the room
- Every photo has a **focus point** measured from where the room's detail is: the kitchen run, the sofa, the fireplace. Windows, glare, ceilings and the frame edges count less
- The camera **stays at eye level** and never drifts up to the ceiling
- In each room it glides towards the side where the room is, lingers there, and then **turns into the next room in the same direction**, with no swing back and no cut
- The exterior walks along the front and up to the entrance at eye level
- The turn between rooms starts and ends on exactly the framing of the two rooms

### Added
- `focus` on every room and `coverFocus` on every residence; existing data is upgraded automatically, and a new photo uploaded in the editor drops its old focus point
- `npm test` checks that every photo has an eye-level focus point and that the camera heads to the room's side

## [4.0.0] — 2026-12-15

### Changed — rooms linked like a real house
- No more corridor before every room. Inside a house the camera **turns left or right** (a 3D turn) and the next room of the same house is right beside it
- **One short corridor only between residences**, titled "Going towards the next residence"
- Each residence takes longer: the exterior is a long look at the design (left side, right side, then the door); each room is shown in full, then the camera looks one way and sweeps to the other
- The walk goes straight from the front door into the first room

### Added
- **15 more rooms** from the same photo shoots as the houses they belong to: Casa Vidrio now has 8 rooms, Castello Alto 5, Casa Cedro 6, Casa Lumen 6 (36 rooms, 45 photographs)
- Existing data picks up the new rooms automatically, unless the agent has changed that house's rooms
- Film grain and vignette over the tour
- `npm test` checks that rooms are linked by turns and that corridors only appear between residences

### Fixed
- Turns and grain use opacity and transforms only, so nothing repaints while the camera moves

## [3.0.0] — 2026-12-15

### Changed — a new walkthrough
- **One continuous tour** replaces the short walkthrough: exterior approach → entrance corridor → each room → corridor → next room, about 4× longer
- Every room now opens **in full** (no crop) over a blurred copy of itself; the camera then walks in and pans across it, with no more sudden, partly cropped close-ups
- **3D corridors** with wall lights join every room; the doorway at the end opens into the next room
- Rooms are grouped into **parts by type** (entrance, living, kitchen & dining, bedrooms, bathrooms, outdoor) with a part title as you enter each one

### Added
- **Grand tour** at `/tour`: all nine buildings in one walk, with "Second building", "Third building"… travel shots between them
- **Play / Pause** autopilot (Space bar), progress bar, "building · part · room" label and a building rail
- Room type field in the agent's residence editor; v2 data is upgraded automatically
- `npm test` now checks the tour: every room included, a corridor before each, no gaps, rooms grouped by type
- Full-quality walkthrough video at `docs/walkthrough.mp4`

### Fixed
- The camera eases over time, not per frame, so it stays smooth on slower devices
- Corridors move the camera rather than repainting textures

## [2.0.0] — 2026-12-15

### Fixed
- The site no longer gets stuck on **"Warming up the database…"**. The downloaded MongoDB (mongodb-memory-server) is gone.

### Added
- **Nine residences** (was six) and **27 new photographs** from Unsplash, 30 in all: Casa Aurea (Newport Coast), Castello Alto (Santa Ynez Valley) and Casa Volcán (Lanzarote) are new; Casa Marea now has a five-room walkthrough and Casa Lumen four
- Vercel support: `vercel.json` and `api/index.js`
- Database status banner on the agent desk and a **Restore originals** button
- Photographer credit on every listing

### Changed
- New store layer (`server/store`): MongoDB driver when `MONGO_URI` is set, otherwise a local data file (`server/data/db.json`), or memory on Vercel
- Single package instead of npm workspaces; API in `server/app.js` + `server/index.js`, API port 5050
- Uploaded plates are stored in the database (`/api/images/:id`) and shrunk in the browser first
- Photographs now live in `client/public/residences`
- Stronger shading behind room titles so text stays readable on bright photos
- README banners updated for nine residences

## [1.0.0] — 2026-12-15

### Added
- Full MERN conversion of the Casa Pietra static template (Developed by Syed Muhammad Tayyab)
- Cinematic scroll walkthrough generalised from 2 fixed rooms to any number of rooms per residence
- Six residences in MongoDB with rooms, specs, tags, architect and a full annual cost breakdown
- Private viewing booking: 21-day diary, five 75-minute slots a day, Sundays closed, 18-hour notice, no double booking (unique partial index)
- Viewing references with look-up, cancellation and an "Add to calendar" (.ics) download
- Server-generated PDF fact sheets (PDFKit), each one captured as a lead
- Agent enquiries and a private list for coming-soon homes
- Client accounts: saved residences, my viewings, profile and password
- Agent desk: dashboard, residence editor with walkthrough-room manager and uploads, viewing diary, leads with CSV export, clients
- Built-in MongoDB fallback so `npm install` → `npm run dev` works with nothing else installed
- Self-hosted Cormorant Garamond and Manrope; self-test, CI, issue and PR templates, Dependabot
- Custom animated header, footer and divider SVGs for the README
