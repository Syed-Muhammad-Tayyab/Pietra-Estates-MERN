<!-- ═══════════════════════════════  Pietra Estates · Developed by Syed Muhammad Tayyab  ═══════════════════════════════ -->

<div align="center">

<img src="docs/assets/header.svg" width="100%" alt="Pietra Estates — Developed by Syed Muhammad Tayyab"/>

<a href="https://github.com/Syed-Muhammad-Tayyab/Pietra-Estates-MERN">
  <img src="https://readme-typing-svg.demolab.com?font=Cormorant+Garamond&weight=500&size=26&duration=2800&pause=800&color=F2C48D&center=true&vCenter=true&width=780&lines=Quiet+luxury+at+dusk.;Scroll+is+the+camera+%E2%80%94+walk+through+every+room.;Private+viewings%2C+one+household+at+a+time.;Every+cost+on+the+table+before+you+fall+for+the+view.;Rooms+linked+like+a+real+house+%E2%80%94+turn+left%2C+turn+right.;Nine+residences.+36+rooms.+45+photographs.;MongoDB+%C2%B7+Express+%C2%B7+React+%C2%B7+Node+%C2%B7+Vercel" alt="Typing SVG"/>
</a>

<br/>

![MongoDB](https://img.shields.io/badge/MongoDB-8-f2c48d?style=for-the-badge&logo=mongodb&logoColor=47A248&labelColor=0b1020)
![Express](https://img.shields.io/badge/Express-4-f2c48d?style=for-the-badge&logo=express&logoColor=fbf6ee&labelColor=0b1020)
![React](https://img.shields.io/badge/React-18-f2c48d?style=for-the-badge&logo=react&logoColor=61dafb&labelColor=0b1020)
![Node.js](https://img.shields.io/badge/Node-%E2%89%A518.18-f2c48d?style=for-the-badge&logo=node.js&logoColor=8cc84b&labelColor=0b1020)
![Vite](https://img.shields.io/badge/Vite-5-f2c48d?style=for-the-badge&logo=vite&logoColor=ffd62e&labelColor=0b1020)
![Vercel](https://img.shields.io/badge/Vercel-ready-f2c48d?style=for-the-badge&logo=vercel&logoColor=fbf6ee&labelColor=0b1020)

![PDFKit](https://img.shields.io/badge/PDF-PDFKit%20fact%20sheets-fbf6ee?style=flat-square&labelColor=0b1020)
![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-fbf6ee?style=flat-square&logo=jsonwebtokens&logoColor=fbf6ee&labelColor=0b1020)
![Driver](https://img.shields.io/badge/MongoDB%20driver-6-fbf6ee?style=flat-square&logo=mongodb&logoColor=fbf6ee&labelColor=0b1020)
![Version](https://img.shields.io/badge/version-5.0.0-fbf6ee?style=flat-square&labelColor=0b1020)
![License](https://img.shields.io/badge/License-MIT-fbf6ee?style=flat-square&labelColor=0b1020)
![CI](https://img.shields.io/github/actions/workflow/status/Syed-Muhammad-Tayyab/Pietra-Estates-MERN/ci.yml?branch=main&style=flat-square&label=CI&labelColor=0b1020&color=f2c48d)
![Stars](https://img.shields.io/github/stars/Syed-Muhammad-Tayyab/Pietra-Estates-MERN?style=flat-square&labelColor=0b1020&color=f2c48d)
![Last commit](https://img.shields.io/github/last-commit/Syed-Muhammad-Tayyab/Pietra-Estates-MERN?style=flat-square&labelColor=0b1020&color=f2c48d)

<h3>
  <a href="#-quick-start">Quick start</a> &nbsp;·&nbsp;
  <a href="#-screenshots">Screenshots</a> &nbsp;·&nbsp;
  <a href="#-features">Features</a> &nbsp;·&nbsp;
  <a href="#-architecture">Architecture</a> &nbsp;·&nbsp;
  <a href="#-deploy-to-vercel">Deploy</a> &nbsp;·&nbsp;
  <a href="#-api-reference">API</a> &nbsp;·&nbsp;
  <a href="#-developer">Developer</a>
</h3>

</div>

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

<div align="center">

### 🎞️ One continuous tour

<img src="docs/screenshots/00-walkthrough.gif" width="92%" alt="The grand tour: a long look at the Casa Pietra exterior, stepping into the full living room, turning right into the dining room, then a corridor on to the second residence, Casa Marea"/>

<sub>A long look at the design → step inside → each room in full → <b>glide at eye level to where the room is</b> → turn that way into the next room of the same house → one corridor to the next residence.<br/><a href="docs/walkthrough.mp4">Watch the 2½-minute tour video (MP4)</a></sub>

</div>

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

<details>
<summary><b>📑 Table of contents</b></summary>

- [About](#-about)
- [Quick start](#-quick-start)
- [Screenshots](#-screenshots)
- [Features](#-features)
- [Tech stack](#-tech-stack)
- [Architecture](#-architecture)
- [How it works](#-how-it-works)
- [Project structure](#-project-structure)
- [Design system](#-design-system)
- [Configuration](#-configuration)
- [Scripts](#-scripts)
- [API reference](#-api-reference)
- [Deploy to Vercel](#-deploy-to-vercel)
- [Roadmap](#-roadmap)
- [FAQ](#-faq)
- [Contributing](#-contributing)
- [License & credits](#-license--credits)
- [Developer](#-developer)

</details>

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## 🏛️ About

**Pietra Estates** is a quiet-luxury estate agency for architect-led homes on the California coast. It started as **Casa Pietra**, a single static page where scrolling moves a camera from the pool deck, through the glass, into each room. That page has been rebuilt as a complete **MERN platform**:

- The scroll camera is **generalised**: every residence gets its own cinematic walkthrough, whatever its number of rooms. Version 4 walks **nine residences, 36 rooms and 45 photographs**, from a two-room Casa Pietra to the eight-room Casa Vidrio.
- Clients book **private viewings** from a live diary, one household per slot, and the server enforces it.
- Every listing puts **every cost on the table**: tax, association, insurance and upkeep, plus a **PDF fact sheet** generated on the server.
- An **agent desk** runs the business: residences, walkthrough rooms, viewings, leads and clients.
- **No database to install, and ready for Vercel.** Locally the data lives in `server/data/db.json`; on Vercel the API runs as one serverless function and uses MongoDB Atlas.

> [!TIP]
> Two commands, nothing else to install: **`npm install`** then **`npm run dev`**. Version 2 drops the downloaded MongoDB, so the site opens straight away with no "warming up".

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## ⚡ Quick start

```bash
git clone https://github.com/Syed-Muhammad-Tayyab/Pietra-Estates-MERN.git
cd Pietra-Estates-MERN
npm install
npm run dev
```

| Service | URL | Notes |
|:--|:--|:--|
| 🏛️ **Site** | http://localhost:5173 | Opens in your browser |
| 🔌 **API** | http://localhost:5050/api/health | Express, restarts when you edit `server/` |
| 🗄️ **Database** | `server/data/db.json` | Created on first start. Set `MONGO_URI` in `.env` to use MongoDB instead |

**Agent desk login**

```
Email     admin@pietra.estate
Password  Admin@12345
```

> [!NOTE]
> Requires **Node.js 18.18 or newer**. To start over with fresh listings and an empty diary, stop the app and delete the `server/data` folder.

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## 📸 Screenshots

<div align="center">

### The house

<img src="docs/screenshots/01-home.jpg" width="92%" alt="Home hero"/>
<sub><b>Now showing.</b> The featured residence with a live listing card, pointer parallax and a slow push-in.</sub>

<br/><br/>

<table>
<tr>
<td width="50%"><img src="docs/screenshots/04-walk-1.jpg" alt="Exterior"/><br/><sub><b>1 · The design.</b> The whole building first. The camera takes its time: left side, right side, then the door.</sub></td>
<td width="50%"><img src="docs/screenshots/04-walk-3.jpg" alt="Stepping inside"/><br/><sub><b>2 · Stepping inside.</b> The camera walks up to the front door and into the first room. No corridor.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/04-walk-4.jpg" alt="The full room"/><br/><sub><b>3 · The whole room.</b> Every room opens in full, nothing cropped, before the camera moves.</sub></td>
<td><img src="docs/screenshots/04-walk-5.jpg" alt="Room with notes"/><br/><sub><b>4 · Room notes.</b> Part, room number, notes and specs.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/04-walk-6.jpg" alt="Looking around the room"/><br/><sub><b>5 · Look at the room.</b> At eye level the camera glides to where the room is (the kitchen run, the sofa, the fireplace), never up to the ceiling.</sub></td>
<td><img src="docs/screenshots/04-walk-7.jpg" alt="Turning into the next room"/><br/><sub><b>6 · Turn into the next room.</b> The rooms are linked: the camera turns right (or left) and the next room of the same house is beside it.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/04-walk-8.jpg" alt="The dining room"/><br/><sub><b>7 · The next room.</b> Kitchen & dining, room 2 of 2.</sub></td>
<td><img src="docs/screenshots/04-walk-9.jpg" alt="See it in person"/><br/><sub><b>8 · See it in person.</b> Book, download the fact sheet, or take the grand tour.</sub></td>
</tr>
</table>

### The grand tour · all nine buildings in one walk

<table>
<tr>
<td width="50%"><img src="docs/screenshots/23-tour-start.jpg" alt="Grand tour start"/><br/><sub><b>Building 1 of 9.</b> Press <b>Play</b> and the camera walks the whole collection by itself.</sub></td>
<td width="50%"><img src="docs/screenshots/24-tour-part.jpg" alt="Part title"/><br/><sub><b>Parts.</b> Rooms are grouped by type: entrance, living, kitchen & dining, bedrooms, bathrooms, outdoor.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/25-tour-travel.jpg" alt="Going towards the next residence"/><br/><sub><b>Going towards the next residence.</b> The only corridor in the tour: one short walk between two houses.</sub></td>
<td><img src="docs/screenshots/27-tour-marea-kitchen.jpg" alt="Casa Marea kitchen"/><br/><sub><b>Casa Marea, part 3.</b> Kitchen & dining · room 3 of 5.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/28-turn-to-next-room.jpg" alt="Turning from the Hearth Room into the Salon"/><br/><sub><b>Casa Vidrio.</b> Turning right from the Hearth Room into the Salon.</sub></td>
<td><img src="docs/screenshots/29-vidrio-salon.jpg" alt="The Salon"/><br/><sub><b>The Salon.</b> Room 2 of 8 in the same house.</sub></td>
</tr>
</table>

### The collection

<img src="docs/screenshots/02-collection.jpg" width="92%" alt="Residences grid"/>
<sub>Nine residences from Laguna Beach to Palm Springs, and one island: available, under offer, sold and coming soon.</sub>

<br/><br/>

<table>
<tr>
<td width="50%"><img src="docs/screenshots/11-catalogue.jpg" alt="Catalogue filters"/><br/><sub><b>Catalogue.</b> Filter by place, status, bedrooms and price.</sub></td>
<td width="50%"><img src="docs/screenshots/03-every-cost.jpg" alt="Every cost on the table"/><br/><sub><b>Every cost on the table.</b> Running costs before the view.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/09-coming-soon.jpg" alt="Coming soon"/><br/><sub><b>Coming soon.</b> The walkthrough ends with the private list.</sub></td>
<td><img src="docs/screenshots/10-sold.jpg" alt="Sold"/><br/><sub><b>Sold.</b> Viewings close; similar homes are suggested.</sub></td>
</tr>
</table>

### Private viewings

<table>
<tr>
<td width="50%"><img src="docs/screenshots/05-booking.jpg" alt="Booking diary"/><br/><sub><b>The diary.</b> 21 days, five 75-minute slots, taken slots struck through.</sub></td>
<td width="50%"><img src="docs/screenshots/06-viewing-confirmed.jpg" alt="Viewing confirmed"/><br/><sub><b>See you there.</b> Reference, status timeline, calendar file, cancel.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/07-factsheet-tab.jpg" alt="Fact sheet"/><br/><sub><b>Fact sheet.</b> One-page PDF made by the server (<a href="docs/casa-pietra-fact-sheet.pdf">sample</a>).</sub></td>
<td><img src="docs/screenshots/08-enquiry.jpg" alt="Ask the agent"/><br/><sub><b>Ask the agent.</b> Enquiries land on the agent desk as leads.</sub></td>
</tr>
</table>

### Agent desk

<img src="docs/screenshots/13-dashboard.jpg" width="92%" alt="Dashboard"/>
<sub><b>Dashboard.</b> Portfolio value, upcoming viewings, open leads, viewings per residence, most-walked homes.</sub>

<br/><br/>

<table>
<tr>
<td width="50%"><img src="docs/screenshots/14-admin-residences.jpg" alt="Residences admin"/><br/><sub><b>Residences.</b> Status, publish and feature in one click.</sub></td>
<td width="50%"><img src="docs/screenshots/15-residence-editor.jpg" alt="Residence editor"/><br/><sub><b>Editor.</b> Upload plates and reorder the walkthrough rooms.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/16-admin-viewings.jpg" alt="Viewings diary"/><br/><sub><b>Viewings.</b> A day-by-day diary with confirm, complete and cancel.</sub></td>
<td><img src="docs/screenshots/17-admin-leads.jpg" alt="Leads"/><br/><sub><b>Leads.</b> Enquiries, fact-sheet downloads, private list, CSV export.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/19-account.jpg" alt="Client account"/><br/><sub><b>Client account.</b> Viewings and saved residences.</sub></td>
<td><img src="docs/screenshots/18-admin-clients.jpg" alt="Clients"/><br/><sub><b>Clients.</b> Roles, viewings and saved homes per client.</sub></td>
</tr>
</table>

### Mobile

<table>
<tr>
<td align="center"><img src="docs/screenshots/20-mobile-home.jpg" width="250" alt="Mobile home"/></td>
<td align="center"><img src="docs/screenshots/21-mobile-walk.jpg" width="250" alt="Mobile walkthrough"/></td>
<td align="center"><img src="docs/screenshots/22-mobile-book.jpg" width="250" alt="Mobile booking"/></td>
</tr>
</table>

<details>
<summary>🔐 Sign-in screen</summary>
<br/>
<img src="docs/screenshots/12-login.jpg" width="80%" alt="Sign in"/>
</details>

</div>

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## ✨ Features

<table>
<tr><th>🏛️ Clients</th><th>📅 Viewings & leads</th><th>🗂️ Agent desk</th></tr>
<tr valign="top">
<td>

- One continuous tour: a long look at the design → step inside → every room → turn → next room
- **Grand tour** of all nine residences, 36 rooms
- Rooms grouped into parts by type; every room shown in full first
- **Play / Pause** autopilot (Space bar), progress bar and "where am I" label
- Rooms of one house linked by a 3D turn, towards where the room is
- Eye-level camera with a measured focus point for every photo
- One short 3D corridor between residences: "Going towards the next residence"
- Film grain and vignette for a cinematic finish
- Smooth at any frame rate; depth blur on the walk up to each front door
- Room and residence rail to jump anywhere in the tour
- Catalogue with filters and sorting
- Status-aware endings: viewing, private list or sold
- Save residences to an account
- Profile and password management

</td>
<td>

- 21-day diary, Monday to Saturday
- Five 75-minute slots a day, 18-hour notice
- One household per slot, enforced by a unique index
- Viewing reference, status timeline, cancel
- "Add to calendar" `.ics` download
- PDF fact sheet with every cost
- Agent enquiries and the private list
- All captured as leads

</td>
<td>

- Live dashboard and portfolio value
- Residence editor with cover and room uploads
- Reorder walkthrough rooms; add specs
- Status, publish and featured toggles
- Viewing diary: confirm, complete, cancel
- Leads inbox with CSV export
- Promote clients to agents
- One featured home at a time

</td>
</tr>
</table>

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## 🧰 Tech stack

| Layer | Technology | Why |
|:--|:--|:--|
| **Database** | MongoDB (official driver 6) | Used when `MONGO_URI` is set, for example MongoDB Atlas |
| **No-setup store** | JSON data file · in-memory on Vercel · [mingo](https://github.com/kofrasa/mingo) queries | Same Mongo-style queries and unique indexes, nothing to install |
| **API** | Node.js · Express 4 | REST routes and middleware; one serverless function on Vercel |
| **PDF** | PDFKit | Server-generated, one-page fact sheets |
| **Auth** | JWT · bcryptjs | Stateless sessions, hashed passwords |
| **Security** | Helmet · express-rate-limit · CORS | Headers, brute-force protection |
| **Uploads** | Multer → stored in the database | Plates (JPG, PNG, WebP), shrunk in the browser to fit Vercel's limit |
| **Client** | React 18 · React Router 6 | SPA with protected client and agent routes |
| **Motion** | `requestAnimationFrame` + CSS transforms | The scroll camera, with no animation library |
| **Build** | Vite 5 | Instant HMR, API proxy |
| **Fonts** | Fontsource (Cormorant Garamond, Manrope) | Self-hosted, work offline |
| **Tooling** | concurrently · nodemon | One install, one command |
| **Hosting** | Vercel | Static `dist/` + `/api` function |

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## 🏗 Architecture

```mermaid
flowchart LR
    subgraph Browser["🖥️ Browser · React + Vite"]
        H[Home<br/>hero + collection] --- W[Residence<br/>tour + booking]
        W --- B[BookingPanel<br/>diary + slots]
        W --- F[Fact sheet · Enquiry]
        G[Grand tour /tour] --- TS[TourStage<br/>one camera · turns · corridors]
        W --- TS
        D[Agent desk] --- A[AuthContext<br/>JWT · saved homes]
    end
    subgraph API["🔌 Express API · server/app.js"]
        MW[helmet · rate-limit<br/>requireAuth · requireAdmin]
        RT[routes<br/>auth · residences · viewings · leads · admin · images]
        PDF[[PDFKit<br/>fact sheet]]
        ST[Store layer<br/>server/store]
    end
    subgraph DB["🗄️ Database (one of)"]
        M[(MongoDB / Atlas<br/>MONGO_URI set)]
        FL[(server/data/db.json<br/>local default)]
        T[(Memory<br/>Vercel demo)]
    end
    Browser -- "/api" --> MW --> RT --> ST
    RT --> PDF
    ST --> M & FL & T
```

| Where it runs | Frontend | API | Data |
|:--|:--|:--|:--|
| `npm run dev` | Vite on :5173 | `server/index.js` on :5050 (proxied) | `server/data/db.json`, or MongoDB if `MONGO_URI` is set |
| `npm run build && npm start` | `dist/` served by Express | same process on :5050 | same as above |
| **Vercel** | `dist/` on the CDN | `api/index.js` serverless function | MongoDB Atlas via `MONGO_URI` (demo memory store if missing) |

### Booking a private viewing

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant UI as BookingPanel
    participant API as /api/viewings
    participant DB as Database
    C->>UI: Open residence → "Private viewing"
    UI->>API: GET /availability?residence=casa-pietra
    API->>DB: viewings holding slots in the next 21 days
    API-->>UI: days × slots {time, free}
    C->>UI: Pick Wed 16 · 11:30 + details
    UI->>API: POST {residence, date, slot, name, email, phone}
    API->>API: isBookable(date, slot) · 18 h notice · status open
    API->>DB: insert Viewing (holdsSlot: true)
    alt another household got there first
        DB-->>API: E11000 (unique residence+date+slot)
        API-->>UI: 409 "That time was just taken"
        UI->>API: reload availability
    else slot free
        DB-->>API: saved · PV-reference
        API-->>UI: 201 viewing
        UI->>C: "See you there." + calendar file
    end
```

### Data model

```mermaid
erDiagram
    RESIDENCE ||--|{ ROOM : "walkthrough plates"
    RESIDENCE ||--o{ VIEWING : "is shown in"
    RESIDENCE ||--o{ LEAD : "generates"
    USER ||--o{ VIEWING : books
    USER }o--o{ RESIDENCE : saves
    RESIDENCE {
        string slug UK
        string name
        string area
        number price
        string status "available | under-offer | sold | coming-soon"
        bool featured
        number beds
        number baths
        number sqft
        object costs "tax · hoa · insurance · upkeep"
        string cover
    }
    ROOM {
        string name
        string text
        string image
        object specs "value · label"
    }
    VIEWING {
        string reference UK
        string date "YYYY-MM-DD"
        string slot "HH:MM"
        string status "requested | confirmed | completed | cancelled"
        bool holdsSlot "unique partial index"
        number household
    }
    LEAD {
        string type "enquiry | factsheet | interest"
        string email
        bool handled
    }
    USER {
        string email UK
        string role "client | admin"
        objectId saved
    }
```

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## 🔍 How it works

<details>
<summary><b>🎥 The tour engine: one camera, one timeline</b></summary>
<br/>

`client/src/tour/engine.js` turns residences into **one list of shots**. One unit is one screen of scrolling:

| Shot | Length | What the camera does |
|:--|:--:|:--|
| `exterior` | 5.2 | The whole design → look left → look right → walk up to the door and straight into the first room |
| `room` | 4.4 | Step in and see **the whole room** → hold → walk in at eye level → glide to the room's focus side → face the next room |
| `link` | 1.5 | **Turn** left or right (a 3D cube turn): the next room of the same house is right there |
| `corridor` | 2.2 | Only between residences: walk a lit 3D corridor, "Going towards the next residence" |
| `final` | 1.6 | Viewing, private list, or end of the tour |

```js
// Rooms are walked in this order, keeping the agent's order inside each type
const ORDER = ['entrance', 'living', 'kitchen', 'bedroom', 'bath', 'outdoor'];

for (const [i, building] of buildings.entries()) {
  if (i > 0) add('corridor');                 // one corridor between two houses
  add('exterior');
  orderRooms(building.rooms).forEach((room, r) => {
    if (r > 0) add('link', { dir: previousRoom.dir, part: newType ? CATEGORY_LABELS[room.category] : null });
    add('room', { dir: Math.sign(room.focus.x) }); // head to where the room is, then turn that way
  });
}
```

**Show the whole room first.** Each photo is laid out at its *contain* size, so nothing is cropped, over a blurred copy of itself. The camera then scales from `1` to the *cover* factor `K = max(vw/w, vh/h)` and beyond while panning, so the walk-in always starts from the full picture.

**The camera looks at the room.** Every photo carries a focus point (`focus: { x, y }`) measured from where its detail is, with windows, glare, ceilings and frame edges weighted down. The camera keeps that height (eye level, never the ceiling), glides towards that side, and turns the same way into the next room.

**Linked rooms.** A turn is two faces of a cube, the room you are in and the next one, rotated 90° around the viewer with a slight pull-back. Each room ends facing the screen at exactly the framing the turn starts from, and the next room starts where the turn ends, so the walk never jumps.

**One corridor per residence.** Walls, floor and ceiling are CSS 3D planes with travertine, wall-light and downlight gradients. The camera moves through them (only a transform changes, nothing repaints), and a clip-path opens the doorway at the end onto the next house.

**Smooth at any frame rate.** The camera eases toward the scroll position over time (`1 − e^(−4.6·dt)`), not per frame. **Play** moves the scroll position at 0.34 screens a second (about 13 s a room), and any wheel, touch or arrow key hands control back to you. `prefers-reduced-motion` turns off easing and blur.

</details>

<details>
<summary><b>🔒 One household per slot, guaranteed</b></summary>
<br/>

Every viewing stores `holdsSlot = status ∈ {requested, confirmed}`. A **unique partial index** guards the slot, in MongoDB and in the built-in store alike:

```js
db.collection('viewings').createIndex(
  { residence: 1, date: 1, slot: 1 },
  { unique: true, partialFilterExpression: { holdsSlot: true } }
);
```

Two clients pressing "Book" at the same moment can't both win: the second insert fails with duplicate-key error `11000`, the API answers `409`, and the diary reloads. Cancelling sets `holdsSlot = false`, which frees the slot instantly.

</details>

<details>
<summary><b>🧾 Fact sheets on the server</b></summary>
<br/>

`POST /api/residences/:slug/factsheet` records a lead, then streams a one-page A4 PDF built with **PDFKit**: header band, cover photo, key facts, description, an annual cost table with a monthly figure, and room-by-room notes. The cover photo is read from the site's own files, from the database for uploaded plates, or fetched from the site itself on Vercel. See the [sample](docs/casa-pietra-fact-sheet.pdf).

</details>

<details>
<summary><b>🗄️ One store, three backends</b></summary>
<br/>

All routes talk to a small store layer in `server/store/` that offers the MongoDB calls the app needs (`find`, `insertOne`, `findOneAndUpdate`, `$inc` / `$push` / `$addToSet`, unique and partial indexes). It picks a backend when the first request arrives:

1. **`MONGO_URI` is set** → the official MongoDB driver (local MongoDB, Docker or Atlas).
2. **Running locally without `MONGO_URI`** → an in-process store saved to `server/data/db.json`.
3. **On Vercel without `MONGO_URI`** → the same store in memory, so a demo deployment still works. The agent desk shows a warning that data resets.

On first start the nine residences and the agent account are seeded. If MongoDB can't be reached, the API falls back to the local store and reports it on `/api/health` and in the dashboard, so the site never hangs on a loading screen.

</details>

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## 🗂 Project structure

```
📦 Pietra-Estates-MERN
├── 📄 package.json              # one package · dev / build / start / test / seed
├── ▲ vercel.json               # Vercel: build → dist, /api → function, SPA fallback
├── ⚡ vite.config.js            # root: client · /api proxy → :5050
├── 📄 .env.example              # copied to .env by npm install
├── 📁 api
│   └── 🔌 index.js              # Vercel serverless entry (exports the Express app)
├── 📁 scripts
│   └── ⚙️ setup-env.js          # creates .env with a random JWT secret
├── 📁 server                    # ── Express API
│   ├── 🧩 app.js                # security, routes, health
│   ├── 🚀 index.js              # local server (also serves dist/ after a build)
│   ├── 🧪 selftest.js           # npm test: tour · diary rules · 45 photos · store · PDF
│   ├── 📁 store                 # MongoDB driver · local file · memory — one API
│   ├── 📁 routes                # auth · residences · viewings · leads · admin · images
│   ├── 📁 lib                   # slots.js (diary rules) · factsheet.js (PDFKit) · auth · config
│   ├── 📁 seed                  # nine residences · agent bootstrap · reset script
│   └── 📁 data                  # db.json (created at runtime, git-ignored)
├── 📁 client                    # ── React app
│   ├── 📁 public/residences     # 🖼️ 45 walkthrough photographs
│   └── 📁 src
│       ├── 📁 tour              # engine.js (timeline) · TourStage.jsx (camera, turns, corridors, HUD)
│       ├── 📁 pages             # Home · Residences · Residence · Tour (grand tour) · ViewingPage · Account …
│       │   └── 📁 admin         # Dashboard · Residences editor · Viewings · Leads · Users
│       ├── 📁 components        # Header · Footer · ResidenceCard · Booking (diary, enquiry, fact sheet)
│       ├── 📁 context           # Auth (saved homes) · Toast
│       └── 🎨 styles/global.css  # dusk navy · amber · travertine
├── 📁 docs                      # header/footer/divider SVGs · screenshots · sample fact sheet
└── 📁 .github                   # CI · issue / PR templates · Dependabot
```

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## 🎨 Design system

| Swatch | Token | Hex | Use |
|:--:|:--|:--|:--|
| ![](https://placehold.co/28x28/0b1020/0b1020.png) | `--navy` | `#0b1020` | Dusk sky, the stage |
| ![](https://placehold.co/28x28/f2c48d/f2c48d.png) | `--amber` | `#f2c48d` | 2700 K lamplight: accents, prices, CTAs |
| ![](https://placehold.co/28x28/fbf6ee/fbf6ee.png) | `--ink` | `#fbf6ee` | Travertine: text, primary buttons |
| ![](https://placehold.co/28x28/7dffa6/7dffa6.png) | `--ok` | `#7dffa6` | "Now showing" dot, available |
| ![](https://placehold.co/28x28/ffcf70/ffcf70.png) | `--warn` | `#ffcf70` | Under offer, requested |
| ![](https://placehold.co/28x28/ff8a8a/ff8a8a.png) | `--bad` | `#ff8a8a` | Sold, cancelled |

**Type:** *Cormorant Garamond* (light) for names and rooms, *Manrope* for facts.
**Voice:** an estate agent who lets the house talk.

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## ⚙️ Configuration

`.env` is created by `npm install` from [`.env.example`](.env.example). On Vercel, set the same names under **Project → Settings → Environment Variables**.

| Variable | Default | Description |
|:--|:--|:--|
| `PORT` | `5050` | Local API port |
| `MONGO_URI` | *empty* | Empty → local data file. Set to `mongodb://…` or `mongodb+srv://…` (Atlas) to use MongoDB |
| `JWT_SECRET` | *random on install* | Signs session tokens. **Set your own on Vercel** |
| `JWT_EXPIRES` | `7d` | Session length |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Listing Agent / admin@pietra.estate / Admin@12345 | First agent, created on first start |

The viewing rules (slots, window, notice) live in [`server/lib/slots.js`](server/lib/slots.js).

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## 📜 Scripts

| Command | What it does |
|:--|:--|
| `npm install` | Installs everything and creates `.env` |
| `npm run dev` | Starts the **API + web app** together |
| `npm test` | Self-test: the tour, diary rules, 45 photos, data store, one household per slot, PDF |
| `npm run seed` | Restores the nine residences (keeps clients, viewings and leads) |
| `npm run build` | Builds the React app into `dist/` |
| `npm run build:pages` | Builds the static GitHub Pages version into `dist/` |
| `npm start` | Production: the API serves the built app on `:5050` |

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## 🔌 API reference

<details>
<summary><b>Show all endpoints</b></summary>
<br/>

| Method | Endpoint | Access | Description |
|:--|:--|:--|:--|
| `GET` | `/api/health` · `/api/config` | public | Status · diary rules |
| `POST` | `/api/auth/register` · `/api/auth/login` | public | Account → token |
| `GET` / `PUT` | `/api/auth/me` · `PUT /api/auth/password` | client | Profile, password |
| `GET` | `/api/auth/saved` · `POST /api/auth/saved/:id` | client | Saved residences (toggle) |
| `GET` | `/api/residences?q=&area=&status=&beds=&max=&sort=` | public | Catalogue |
| `GET` | `/api/residences/featured` · `/api/residences/:slug` | public | Featured · one residence (rooms carry a `category`) |
| `POST` | `/api/residences/:slug/factsheet` | public | PDF download (records a lead) |
| `POST` / `PUT` / `DELETE` | `/api/residences[/:id]` | agent | Manage residences |
| `POST` · `GET` | `/api/images` · `/api/images/:id` | agent · public | Upload a plate (stored in the database) · serve it |
| `POST` | `/api/admin/reset-residences` | agent | Restore the original nine residences |
| `GET` | `/api/viewings/availability?residence=` | public | Diary: days × slots |
| `POST` | `/api/viewings` | public | Book a private viewing |
| `GET` | `/api/viewings/ref/:reference?email=` | public | Look up a booking |
| `PATCH` | `/api/viewings/ref/:reference/cancel` | owner | Cancel and free the slot |
| `GET` | `/api/viewings/mine` | client | My viewings |
| `GET` · `PATCH` | `/api/viewings` · `/api/viewings/:id/status` | agent | Diary, status changes |
| `POST` | `/api/leads` | public | Enquiry or private list |
| `GET` · `PATCH` · `DELETE` | `/api/leads[/:id]` | agent | Leads inbox |
| `GET` | `/api/admin/stats` · `/api/admin/users` | agent | Dashboard · clients |

**Example: book a slot**

```bash
curl -X POST http://localhost:5050/api/viewings -H "Content-Type: application/json" \
  -d '{"residence":"casa-pietra","date":"2026-12-16","slot":"11:30","name":"Amelia Hart","email":"amelia@example.com","phone":"+1 310 555 0144"}'
```

</details>

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## 🌍 Live on GitHub Pages

**https://syed-muhammad-tayyab.github.io/Pietra-Estates-MERN/**

Every push to `main` runs [`pages.yml`](.github/workflows/pages.yml), which builds the site with `npm run build:pages` and publishes it. One-time setup: **Settings → Pages → Source → GitHub Actions**.

GitHub Pages only serves static files, so in this build the same Express route files run inside the browser ([`client/pages-demo`](client/pages-demo)). Bookings, accounts and agent changes are saved in the visitor's own browser. For one shared database, deploy to Vercel with MongoDB Atlas (below).

## ▲ Deploy to Vercel

The repo is already set up for Vercel (`vercel.json` + `api/index.js`), so there is nothing to change in the code.

1. **Create a free database.** On [MongoDB Atlas](https://www.mongodb.com/atlas) create an M0 cluster, add a database user, and under *Network Access* allow `0.0.0.0/0` (Vercel has no fixed IP). Copy the connection string and add a database name, for example `…mongodb.net/pietra_estates`.
2. **Import the repo.** On [vercel.com/new](https://vercel.com/new) pick this GitHub repo. Vercel reads `vercel.json`: framework **Vite**, build `npm run build`, output `dist`. Leave the root directory as `./`.
3. **Add environment variables** (Project → Settings → Environment Variables):

   | Name | Value |
   |:--|:--|
   | `MONGO_URI` | your Atlas connection string |
   | `JWT_SECRET` | any long random text |
   | `ADMIN_EMAIL` / `ADMIN_PASSWORD` | the agent login you want |

4. **Deploy.** Open `https://<your-project>.vercel.app/api/health`. It should show `"store":"mongodb"` and no warning.

> [!IMPORTANT]
> Without `MONGO_URI` the site still deploys and works as a **demo**: data lives in memory and resets whenever Vercel restarts the function. The agent desk shows this warning.

> [!TIP]
> Uploaded plates are stored in the database (not on disk), so they survive on Vercel. Photos are shrunk in the browser before upload to stay under Vercel's 4.5 MB request limit. The 45 built-in photographs are served as static files from the CDN.

**Other hosts** (Render, Railway, a VPS): build command `npm install && npm run build`, start command `npm start`, and the same environment variables.

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## 🗺 Roadmap

- [x] Scroll camera for any number of rooms
- [x] Private viewing diary with no double booking
- [x] PDF fact sheets on the server
- [x] Agent desk: residences, rooms, viewings, leads, clients
- [x] Nine residences, 30 photographs (v2)
- [x] One continuous tour, parts by room type and a grand tour of every building (v3)
- [x] Linked rooms (turn left or right), one corridor between residences, 36 rooms and 45 photographs (v4)
- [x] Eye-level camera that heads to where each room is, with measured focus points (v5)
- [x] No-setup local data file and one-click Vercel deployment (v2)
- [ ] Email confirmations for viewings (Nodemailer / Resend)
- [ ] Map view of the collection
- [ ] Per-residence agent assignment and calendars
- [ ] Video plates and 3D floor plans
- [ ] Mortgage and cost-of-ownership calculator

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## ❓ FAQ

<details>
<summary><b>Do I need to install MongoDB?</b></summary>
<br/>No. Without <code>MONGO_URI</code> the site saves everything to <code>server/data/db.json</code>. To use MongoDB, put a connection string in <code>MONGO_URI</code> in <code>.env</code>.
</details>

<details>
<summary><b>It said "Warming up the database…" in version 1</b></summary>
<br/>Version 1 downloaded a MongoDB binary on first run, which could hang on some networks and could not run on Vercel. Version 2 removes that completely. If a page can't load, the API isn't running: keep <code>npm run dev</code> open and read the <code>[api]</code> lines in the terminal.
</details>

<details>
<summary><b>The Vercel site shows "Demo mode"</b></summary>
<br/>Add <code>MONGO_URI</code> in the Vercel project settings and redeploy.
</details>

<details>
<summary><b>How do I add a residence with its own walkthrough?</b></summary>
<br/>Go to Agent desk → Residences → <b>New residence</b>. Upload an exterior plate, then add rooms, each with a photo, a <b>room type</b> (living, kitchen, bedroom…), a sentence and up to three specs. The tour groups rooms by type automatically and keeps your order within each type. Landscape photos at 1600 px or wider work best.
</details>

<details>
<summary><b>Can I change the viewing hours?</b></summary>
<br/>Yes. Edit <code>SLOTS</code>, <code>BOOKING_WINDOW_DAYS</code> and <code>MIN_NOTICE_HOURS</code> in <code>server/lib/slots.js</code>.
</details>

<details>
<summary><b>How do I reset the residences?</b></summary>
<br/>Agent desk → Residences → <b>Restore originals</b>, or run <code>npm run seed</code>. To wipe everything locally, stop the app and delete <code>server/data</code>.
</details>

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## 🤝 Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md), then open a pull request. To report a vulnerability privately, see [SECURITY.md](SECURITY.md).

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## 📄 License & credits

Released under the [MIT License](LICENSE) © 2026 **Syed Muhammad Tayyab**.

- **Pietra Estates** is a concept agency. Listings, prices and costs are illustrative.
- Casa Pietra plates come from the original template. The other eight residences use 42 photographs and renders from [Unsplash](https://unsplash.com), credited on each listing:

  | Residence | Credit |
  |:--|:--|
  | Casa Marea · Malibu | [RETRATO INMOBILIARIO](https://unsplash.com/@retratoinmobiliario) |
  | Casa Lumen · Rancho Santa Fe | [Salman Saqib / SD Studio](https://unsplash.com/@salmansaqib) |
  | Casa Vidrio · Montecito | [Salvo Media LLC](https://unsplash.com/@salvomedia) |
  | Casa Aurea · Newport Coast | Firli S · Alvaro Riestra · Aalo Lens |
  | Castello Alto · Santa Ynez Valley | Ed Wingate · Salman Saqib |
  | Casa Cedro · Carmel-by-the-Sea | [Point3D Commercial Imaging](https://unsplash.com/@3dottawa) |
  | Casa Volcán · Lanzarote | Igor Savelev · Maria Lupan |
  | Casa Noche · Palm Springs | [Salman Saqib / SD Studio](https://unsplash.com/@salmansaqib) |

- Fonts: [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) and [Manrope](https://fonts.google.com/specimen/Manrope) (SIL Open Font License), via Fontsource.
- README widgets: custom Pietra header/footer SVGs, [readme-typing-svg](https://github.com/DenverCoder1/readme-typing-svg), [shields.io](https://shields.io).

<p align="center"><img src="docs/assets/divider.svg" width="100%" alt=""/></p>

## 👨‍💻 Developer

<div align="center">

<img src="https://github.com/Syed-Muhammad-Tayyab.png" width="110" style="border-radius:50%" alt="Syed Muhammad Tayyab"/>

### Syed Muhammad Tayyab

**BSCS · Information Security · Full-stack & MERN developer**

<a href="https://github.com/Syed-Muhammad-Tayyab"><img src="https://img.shields.io/badge/GitHub-Syed--Muhammad--Tayyab-f2c48d?style=for-the-badge&logo=github&logoColor=fbf6ee&labelColor=0b1020" alt="GitHub"/></a>

<sub>If Pietra Estates inspired you, leave a ⭐ — it helps a lot.</sub>

</div>

<img src="docs/assets/footer.svg" width="100%" alt="Pietra Estates footer — Developed by Syed Muhammad Tayyab"/>
