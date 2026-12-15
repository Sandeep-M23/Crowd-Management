# Kloudspot Crowd Management

A crowd management dashboard: sign in, see live occupancy, today's footfall and average dwell time, follow occupancy and demographics over the day, and browse paginated entry and exit records. Alerts arrive live over Socket.IO.

Screens: **Login**, **Overview**, **Crowd Entries**, and an **Alerts** drawer opened from the bell.

## Stack

- Next.js 15 (App Router), React 19, TypeScript
- TanStack Query for data fetching, caching and retries
- Tailwind CSS 3
- Recharts for the charts
- axios for the API, `socket.io-client` for live events
- `react-hook-form` and `zod` for the login form
- `dayjs` (with timezone support), `js-cookie`, `sonner`, `lucide-react`

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000 (it redirects to `/login`) and sign in with the credentials you were given.

### Environment variables

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | REST API base URL | `https://hiring-dev.internal.kloudspot.com/api` |
| `NEXT_PUBLIC_SOCKET_URL` | Socket.IO server | `https://hiring-dev.internal.kloudspot.com` |

### Scripts

- `npm run dev` start the dev server
- `npm run build` production build
- `npm run lint` lint

## Project structure

```
app/
  (Auth)/login            login route
  (Main)/overview         overview route
  (Main)/entries          crowd entries route
  (Main)/layout.tsx       providers and app shell
  loading.tsx             splash screen while a route loads
  not-found.tsx, error.tsx, global-error.tsx
@types/                   payload, entity, component and context types
components/
  block/                  page-level components (Login, Overview, Entries, Layout, Alerts)
  shared/                 reusable pieces (Logo, TextField, Pagination, DateRangeSelect, SplashScreen)
  ui/                     primitives
context/                  auth, site, alerts and query providers
hooks/
  queries/                TanStack Query hooks for the analytics, entries and sites calls
  useOverviewData.tsx     shapes the query results for the overview sections
  useSocket.tsx           Socket.IO connection
utils/
  apis/                   one handleXxx function per API call
  constants/others/       paths, cookie names, page titles, nav links, config
  forms/                  zod schemas and defaults
  helpers/others/         date, retry rule, socket payload parsing, class names
  services/axios/         axios client (axios.tsx), error helpers (error.tsx), getData and postData (index.tsx)
middleware.ts             redirects unauthenticated users to /login
```

## How it works

- **Auth.** The login call returns a JWT that is stored in a cookie for about an hour. `middleware.ts` redirects unauthenticated requests to `/login`, and signed-in users away from it. The axios client attaches the token only when one exists, and a 401 on any call except login clears the session and returns to the login page. Tokens are never logged.
- **API layer.** Each call is a small `handleXxx` function built on `getData` and `postData`. TanStack Query runs them, caches results, cancels replaced requests, and retries network failures and 5xx responses twice. A failed refresh shows a toast; a failed first load is shown in the section itself.
- **Time ranges.** "Today" runs from local midnight in the selected site's timezone up to now. Comparison figures use the same window shifted back one day, up to the same time of day when viewing today.
- **Overview.** Live Occupancy, Footfall and Avg Dwell Time are separate cards, followed by the occupancy chart, the demographics donut and the male vs female timeline. Data refreshes quietly every minute, and the `live_occupancy` socket event updates the live figure in between.
- **Alerts.** The bell opens a drawer that is seeded from today's entry records and then receives `alert` socket events for the selected site.
- **Entries.** Server-side pagination (11 rows per page) showing name, gender, entry, exit and dwell time. The page resets to 1 when the site or day changes.
- **Splash and error pages.** A splash screen shows on load and when signing in or out; there are branded 404 and error pages.
- **Security headers.** `next.config.ts` sets frame, content-type, referrer and HSTS headers on every route.
- **Every view** has loading, empty and error states.

## Deploying

Live: https://kloudspot-crowd-management-one.vercel.app

The app is a standard Next.js build and deploys on Vercel. Set `NEXT_PUBLIC_API_BASE_URL` and `NEXT_PUBLIC_SOCKET_URL` in the project environment variables, then deploy.

## Known limitations

- **Gender in entries.** The `gender` field is returned by the entry-exit endpoint but is missing from the Swagger spec, so the type marks it optional and the table shows `--` when it is absent.
- **Socket payloads.** The `alert` and `live_occupancy` payload shapes are not documented, so they are parsed defensively.
- **Staging data.** Analytics depend on the staging simulation, so charts can be empty when it is not running.
- **Language toggle.** The En / ع switch is visual only; there is no translation yet.
