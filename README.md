# Lead Capture

A premium lead generation system for websites. Capture visitor leads through an embeddable widget, manage them in a dashboard, and export to CSV.

## Architecture

- **Frontend:** React 19 + Vite + Tailwind CSS + framer-motion + React Router
- **Backend:** Express + PostgreSQL (node-postgres, connection pool)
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

### Option 1: Docker (recommended)

Start PostgreSQL and the backend with Docker Compose:

```bash
# Start PostgreSQL
docker run -d --name leadcapture-pg \
  -e POSTGRES_DB=leads \
  -e POSTGRES_USER=leaduser \
  -e POSTGRES_PASSWORD=leadpass \
  -p 5432:5432 \
  postgres:16-alpine

# Copy env and configure
cd server
cp .env.example .env
# Edit .env if needed (defaults match the Docker run above)

# Terminal 1 — backend
npm install
npm start          # http://localhost:5001

# Terminal 2 — frontend
cd ../client
npm install
npm run dev        # http://localhost:5173
```

### Option 2: Local PostgreSQL

Install PostgreSQL locally, create a `leads` database, then:

```bash
cd server
cp .env.example .env
# Update .env with your local PostgreSQL credentials
npm install
npm start
cd ../client
npm install
npm run dev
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

## Environment variables (server)

| Variable | Default | Description |
|----------|---------|-------------|
| PG_HOST | localhost | PostgreSQL host |
| PG_PORT | 5432 | PostgreSQL port |
| PG_USER | leaduser | PostgreSQL user |
| PG_PASSWORD | leadpass | PostgreSQL password |
| PG_DATABASE | leads | PostgreSQL database name |
| PORT | 5001 | API server port |
