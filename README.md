# Lead Capture

A premium lead generation system for websites. Capture visitor leads through an embeddable widget, manage them in a dashboard, and export to CSV.

## Architecture

- **Frontend:** React 19 + Vite + Tailwind CSS + framer-motion + React Router
- **Backend:** Express + SQLite (better-sqlite3, WAL mode)
- **Design:** Ink & gold palette, Playfair Display headings, Inter body

## Features

- **Embeddable widget** — Floating button + lead capture form, configurable theme/position/copy
- **Dashboard** — Lead stats (total, today, this week), recent leads table, activity chart
- **Lead management** — Search, pagination, export to CSV, delete
- **Site management** — Register websites, get unique widget IDs
- **Widget builder** — Live preview + embed code generator

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sites` | Register a website (returns widget ID) |
| GET | `/api/sites` | List all sites |
| GET | `/api/sites/:id` | Get single site |
| POST | `/api/leads` | Capture a lead (widget endpoint) |
| GET | `/api/leads` | List leads (search, filter, paginate) |
| GET | `/api/leads/:id` | Get single lead |
| DELETE | `/api/leads/:id` | Delete a lead |
| GET | `/api/leads/export` | Export leads to CSV |
| GET | `/api/stats` | Lead statistics |

## Run locally

```bash
# Terminal 1 — backend
cd server
npm install
npm start          # http://localhost:5001

# Terminal 2 — frontend
cd client
npm install
npm run dev        # http://localhost:5173
```

## Widget embed

```html
<script defer src="http://localhost:5001/widget.js" data-widget="lcw_xxx"></script>
```

Add this to any website to display the lead capture widget.

## Build

```bash
cd client && npm run build   # frontend → dist/
cd server && npm start        # backend on port 5001
```
