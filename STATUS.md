# PortPilot — Build Status

_Last updated: 2026-07-29_

## Done (Phase 1)

### Backend (`backend/`) — FastAPI + psutil
- App structure: `app/config.py`, `app/main.py`, `app/routers/{system,processes}.py`, `app/schemas/{common,system,process}.py`, `app/services/{collector,system_info,ports,audit}.py`.
- Real, verified endpoints (no mock data):
  - `GET /api/health`
  - `GET /api/system/host`, `/api/system/interfaces`, `/api/system/privilege`, `/api/system/summary`
  - `GET /api/processes`, `GET /api/processes/{pid}`
  - `POST /api/processes/{pid}/stop`, `POST /api/processes/{pid}/force-stop`
- Live psutil-backed collector: process↔port↔user correlation, persistent `Process` cache so `cpu_percent()` deltas are meaningful, well-known-port→service name lookup, graceful degradation (`limited_privilege` flag) instead of crashing when unelevated.
- Real Stop / Force Stop via `psutil.terminate()`/`.kill()`, with `AccessDenied`/`NoSuchProcess` caught and returned as a clean `ActionResult` (never a 500), and protected PIDs (0/1/4) blocked outright.
- In-memory audit log (`services/audit.py`) feeding `recent_actions` and the drawer's History tab.
- Security warnings (unelevated, nmap missing, non-localhost bind, TLS not configured) computed for the alert-banner UI.
- Serves the built frontend (`frontend/dist`) directly with SPA fallback routing — verified working standalone with no Vite dev server running.
- Python 3.12 + venv set up at `backend/.venv`; `requirements.txt` pinned.

### Frontend (`frontend/`) — React + TS + Vite + Tailwind + shadcn/ui
- Tech stack exactly as specified: TanStack Query/Table/Virtual, Framer Motion, Recharts, Sonner, react-router-dom, Lucide icons.
- App shell: collapsible desktop sidebar (icon-only + tooltips, animated width), mobile slide-in drawer, sticky top nav (search, connection status, host name, theme selector, notifications, settings shortcut, avatar menu), dismissible security-warning banners.
- Theming: hand-rolled light/dark/system (no `next-themes`), persisted, non-pure-black dark palette, `prefers-reduced-motion` respected globally.
- Routing: `/` Dashboard, `/local` Local Machine (process/port table), plus 7 routed "coming soon" stub pages (`/remote-scanner`, `/agents`, `/firewall`, `/commands`, `/audit-log`, `/settings`, `/help`) and a 404 page. All lazy-loaded.
- Dashboard: 8 live animated summary cards (listening ports, processes, connections, hosts, agents, blocked ports, warnings, recent actions) with sparklines, click-through filtering into `/local`; network overview with Table/Topology view toggle.
- Process/Port table (`/local`): all 16 spec columns, sort/resize/reorder/hide, virtualized rows, debounced search, multi-filter, saved views, multi-select bulk actions, CSV/JSON export, keyboard navigation, mobile card-list fallback.
- Row actions: Inspect, real Stop/Force Stop (with confirm dialog + required "unsaved data" checkbox for force-stop), Block/Unblock Port (disabled + tooltip, since no firewall backend yet) with Copy Command fallback (Windows + Linux/ufw/iptables command generation), Copy Details, Rescan.
- Process detail drawer: deep-linked via `?pid=`, 5 tabs (Overview, Connections, Resource usage, Commands, History).
- Verified: `npm run dev` against the live backend, `npm run build` (clean, code-split output in `frontend/dist`), `tsc --noEmit` clean, mobile-width layout has no horizontal overflow, standalone FastAPI-served build confirmed working end-to-end.

## Not started / left to build

These were explicitly out of scope for this session (stubbed pages only, no backend behind them):

- **Remote Scanner** — step-based scan form, scan profiles, nmap integration, live scan progress/results.
- **Managed Agents** — agent registration/connection, remote host management, agent-reported data.
- **Firewall Rules** — real block/unblock port backend (Windows `netsh` / Linux `ufw`/`iptables` execution), rule list/management UI wired to real state.
- **Command Generator page** — the dedicated standalone page (OS/environment/action selectors, SSH/Docker/Kubernetes command variants); today this logic only exists inline as the Copy Command dialog on the process table.
- **Audit Log page** — a real persisted, browsable audit log UI; currently only an in-memory, non-persistent backend log feeding the dashboard card and drawer History tab.
- **Settings page** — currently a placeholder; no real preferences (beyond theme, which already works) are wired up.
- **Help page** — placeholder only.
- **Native packaging** — PyInstaller/equivalent builds for Windows and Linux so the app runs without Node.js/Python installed at runtime.

Smaller known gaps / deliberate phase-1 simplifications:

- No WebSocket/SSE — dashboard and process table update via polling (5s interval).
- Filtering/sorting/pagination for `/api/processes` is entirely client-side (fine at current scale; would need a server-side query path for large fleets).
- Column reordering is button-based (move left/right), not drag-and-drop.
- "Version" column is always `null`/Unknown — real service/version fingerprinting is Remote Scanner territory.
- Dashboard sparklines and history are session-only (reset on page reload / backend restart), not persisted time-series data.
- Global search in the top nav is present but not yet wired to a real cross-page search action.
- Notifications bell is a placeholder popover (no real notification stream yet).
- No automated test suite (unit/e2e) has been added yet.

## How to run it

```
# Backend (serves the built frontend too)
cd backend
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000

# Frontend dev mode (hot reload, proxies /api to the backend above)
cd frontend
npm run dev

# Production build
cd frontend
npm run build   # outputs to frontend/dist, served by the backend automatically
```
