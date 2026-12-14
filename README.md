# CrowdLens

A crowd management dashboard: sign in, see live occupancy, today's footfall and average dwell time, follow occupancy and demographics over the day, and browse paginated entry and exit records. Alerts arrive live over Socket.IO.

Screens: **Login**, **Overview**, **Crowd Entries**, and an **Alerts** drawer opened from the bell.

## Stack

- Next.js 15 (App Router), React 19, TypeScript
- Tailwind CSS 3
- Recharts for the charts
- axios for the API, `socket.io-client` for live events
- `react-hook-form` and `zod` for the login form
- `dayjs` (with timezone support), `js-cookie`, `sonner`, `lucide-react`

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000 and sign in with the credentials you were given.

### Environment variables

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | REST API base URL | `https://hiring-dev.internal.kloudspot.com/api` |
| `NEXT_PUBLIC_SOCKET_URL` | Socket.IO server | `https://hiring-dev.internal.kloudspot.com` |
| `NEXT_PUBLIC_USE_MOCK` | Run on generated data (login accepts any credentials) | `false` |

Mock mode exists because the staging analytics return zeros until the live simulation is running. It is meant for local development only and should stay off in production.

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
@types/{api,pages,context}  payload, entity and context types
components/
  block/                  page-level components (Login, Overview, Entries, Layout, Alerts)
  shared/                 reusable pieces (Logo, TextField, Pagination, DateRangeSelect)
  ui/                     primitives
context/{auth,site,alerts}  React context providers
hooks/                    useLoading, useSocket, useOverviewData
utils/
  apis/                   one handleXxx function per API call
  constants/others/       paths, cookie names, page titles, config
  forms/                  zod schemas and defaults
  helpers/others/         date, socket payload parsing, class names
  services/               axios client, error toasts, mock data
middleware.ts             redirects unauthenticated users to /login
```

## How it works

- **Auth.** The login call returns a JWT that is stored in a cookie for about an hour. `middleware.ts` redirects unauthenticated requests to `/login`, and signed-in users away from it. The axios client attaches the token only when one exists, and a 401 clears the session and returns to the login page. Tokens are never logged.
- **API layer.** Every call is a `handleXxx({ payload, setLoading })` function that sets a named loading flag, calls the API, shows a toast on failure and returns the response. Components check `result?.status === 200`.
- **Time ranges.** "Today" runs from local midnight in the selected site's timezone up to now. Comparison figures use the same window shifted back one day.
- **Overview.** The analytics calls run in parallel and refresh quietly every minute. The `live_occupancy` socket event updates the live occupancy figure between refreshes.
- **Alerts.** The drawer is seeded from today's entry records and then receives `alert` socket events for the selected site.
- **Entries.** Server-side pagination (11 rows per page). The page resets to 1 when the site or day changes.
- **Every view** has loading, empty and error states.

## Known limitations

- **Gender in entries.** The entry-exit endpoint in the Swagger spec has no gender field, so the Sex column shows `--` unless the API starts returning one.
- **Socket payloads.** The `alert` and `live_occupancy` payload shapes are not documented, so they are parsed defensively. Field names may need adjusting once real events are observed.
- **Staging data.** Analytics are empty until the simulation runs, and the provided accounts cannot start it.
- **Assets.** The logo and the login background are placeholders until the brand assets are available.
- **Language toggle.** The En / ع switch is visual only; there is no translation yet.
