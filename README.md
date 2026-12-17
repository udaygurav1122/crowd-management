# Kloudspot Crowd Management System

A frontend Crowd Management System built with **React + TypeScript + Vite + Bootstrap 5 + Recharts + Socket.IO Client**, integrating directly with the Kloudspot API (`https://hiring-dev.internal.kloudspot.com`).

---

## Project Structure

```text
Crowd Management System/
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common/          # KloudspotLogo, Loader, ErrorState, EmptyState, DateSelector
    │   │   ├── dashboard/       # MetricCard, OccupancyChart, DemographicsDonut, DemographicsTimeline
    │   │   ├── entries/         # EntriesTable, EntriesPagination
    │   │   └── layout/          # Sidebar, Header, MainLayout, AlertsDrawer
    │   ├── context/             # AuthContext, SiteContext, LanguageContext
    │   ├── hooks/               # useSocket (Socket.IO alert & live_occupancy listeners)
    │   ├── pages/               # Login, Dashboard, CrowdEntries, NotFound
    │   ├── services/            # Axios client, auth, sites, analytics, entries, socketService
    │   ├── styles/              # theme.css
    │   ├── types/               # TypeScript interfaces aligned to Swagger spec
    │   └── utils/               # UTC date helpers, formatters, in-memory cache
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    └── .env.example
```

---

## Local Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173/login` in your browser.

---

## Production Build

```bash
cd frontend
npm run build
```
