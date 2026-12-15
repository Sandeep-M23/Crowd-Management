# Kloudspot Crowd Management: Frontend Plan

Project name: **Kloudspot Crowd Management** (repo: `Kloudspot-Crowd-Management`, package name: `crowd-management-system`).

Kloudspot Frontend Software Engineer technical assessment. The requirements are in `PROBLEM_STATEMENT.md`. This document records the plan, the decisions made along the way, and the final status.

Live demo: https://kloudspot-crowd-management-one.vercel.app

## 1. Requirements (from the brief)

| Area | Requirement | Status |
|---|---|---|
| Login | Email/login ID, masked password with visibility toggle, redirect to dashboard on success, inline error on failure | Done |
| Overview dashboard | Live occupancy, today's footfall, average dwell time (with comparison indicators); occupancy time-series chart; demographics chart (male vs female, pie or time series) | Done |
| Crowd Entries | Paginated table: visitor name, gender, entry time, exit time, dwell time | Done |
| Real-time | Socket.IO events `alert` and `live_occupancy` (websocket transport) | Done |
| Security | Protected pages need auth; tokens never logged or exposed | Done |
| Performance / UX | Dashboard ~2-5 s; paginated table; desktop viewports | Done |
| Deliverables | Live demo URL, public GitHub repo with README.md, resume link | Demo and repo done |

## 2. Stack and conventions

**Stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 3, TanStack Query, axios, `js-cookie`, `react-hook-form` + `zod`, Recharts, `sonner`, `dayjs`, `lucide-react`, and `socket.io-client`. Deployed on Vercel.

**Conventions**
- **Folders:** route groups `app/(Auth)/...` and `app/(Main)/...`; `components/ui` (primitives), `components/shared` (reusable pieces), `components/block/<Page>/Sections/...` (page-specific); `utils/{apis,constants,helpers,forms,services}`, `@types/{api,components,context,forms,helpers,hooks,pages}`, `context/<name>/index.tsx`, `hooks/`.
- **Pages:** thin `page.tsx` files that render block components; `layout.tsx` only sets `metadata` from a `HEADER_TITLE` constant.
- **API layer:** one `handleXxx` function per call in `utils/apis/<area>/index.tsx`, built on `getData` and `postData`. TanStack Query hooks in `hooks/queries` run them, cache the results and cancel replaced requests.
- **Errors:** axios errors are used directly; `getErrorStatus` and `getErrorMessage` (in `utils/services/axios/error.tsx`) give the status and a user-facing message. Failed refreshes show a toast; failed first loads show inline.
- **Types:** all types live under `@types`, imported as `@/@types/...`; only `TChildren` and `TCallOptions` are global.
- **Forms:** `react-hook-form` + `zodResolver`, schemas and defaults in `utils/forms`.
- **Style:** single quotes (including JSX `className='...'`), semicolons, 2-space indent, named exports, Tailwind utilities merged with `cn()`.
- **Comments:** short single-line `//` comments above the code explaining why.
- **State and auth:** React context for auth, the selected site and alerts; the token in a cookie; `middleware.ts` for route protection.

## 3. API contract (Swagger is the source of truth)

Base URL (`NEXT_PUBLIC_API_BASE_URL`): `https://hiring-dev.internal.kloudspot.com/api`

| Purpose | Method and path | Request body | Response (key fields) |
|---|---|---|---|
| Login | `POST /auth/login` | `{email, password}` | `{token}` (JWT, ~1 h) |
| Sites and zones | `GET /sites` | none | `[{siteId, name, timezone, zones[]}]` |
| Footfall | `POST /analytics/footfall` | `{siteId, fromUtc, toUtc}` (epoch ms) | `{footfall}` |
| Dwell | `POST /analytics/dwell` | same | `{avgDwellMinutes, dwellRecords}` |
| Occupancy | `POST /analytics/occupancy` | same | `{buckets:[{utc, local, avg}]}` (hourly) |
| Demographics | `POST /analytics/demographics` | same | `{buckets:[{utc, local, male, female}]}` (hourly) |
| Entries | `POST /analytics/entry-exit` | same + `pageNumber`, `pageSize` | `{totalRecords, totalPages, records[]}`; each record includes `gender` |

Everything except login needs `Authorization: Bearer <token>`. Test accounts are in `.env` (git-ignored); never commit the passwords.

Socket events (same host, websocket transport, token passed in `auth`):
- `alert`: `{ts, eventId, direction, personName, severity, zoneName, zoneId, siteName, siteId}`
- `live_occupancy`: `{ts, siteId, siteOccupancy, zoneId, zoneOccupancy, genderCount:{male, female}}`

## 4. Structure

```
app/
  (Auth)/login/{layout.tsx,page.tsx}         login
  (Main)/layout.tsx                          providers and app shell
  (Main)/overview/{layout.tsx,page.tsx}      dashboard
  (Main)/entries/{layout.tsx,page.tsx}       crowd entries
  loading.tsx, not-found.tsx, error.tsx, global-error.tsx
@types/                                      api, components, context, forms, helpers, hooks, pages
components/
  shared/                                    Logo, TextField, Pagination, DateRangeSelect, SplashScreen
  block/Overview/Sections/                   SummaryCards, OccupancyChart, DemographicsDonut, DemographicsChart
  block/Entries/Sections/                    EntriesList, EntriesTable
  block/Layout/                              Sidebar, Topbar, RangeFilter
  block/Alerts/                              AlertsDrawer
  block/Login/                               LoginForm
context/{auth,site,alerts,query}/index.tsx
hooks/queries/                               useAnalytics, useEntries, useSites
hooks/{useOverviewData,useSocket}.tsx
utils/
  apis/{auth,analytics,sites}/index.tsx
  services/axios/{axios,error,index}.tsx     client, error helpers, getData and postData
  constants/others/                          paths, cookies, header, nav, config, date, queryKeys
  forms/{schemas,defaults}/index.tsx
  helpers/others/                            date, retry, socket, cookies, cn
middleware.ts                                redirect unauthenticated users to /login
```

Key decisions:
- "Today" = local midnight in the site's timezone (from `/sites`) up to now; the comparison uses the same window shifted back one day (up to the same time of day when viewing today).
- Overview data refreshes about once a minute; the socket updates live occupancy and the alerts feed in between.
- Live Occupancy, Footfall and Avg Dwell Time are three separate cards.
- Entries use server-side pagination (11 per page) with a shared `Pagination` component.
- Token in a cookie for about an hour; a 401 on any call except login clears the session and redirects to `/login`.
- Charts use Recharts directly.
- A splash screen shows on load and when signing in or out; every view has loading, empty and error states.
- Security headers (frame, content-type, referrer, HSTS) are set in `next.config.ts`; a full CSP was left out to avoid blocking the API and socket hosts.

## 5. Issues found and how they were resolved

1. **No analytics data at first.** The simulation was not running when the project started. Staging now returns data and live socket events, so everything was checked against real responses.
2. **Socket payloads were undocumented.** Real events were captured (see section 3) and the parsers in `utils/helpers/others/socket.tsx` read those fields, with fallbacks for other names.
3. **Gender field.** It is missing from the Swagger spec but is returned in every entry record, so the table shows it.
4. **Figma prototype.** It could not be opened from the build environment, so the layout follows the brief and the available design assets.
5. **CORS.** Confirmed that the API accepts requests from the deployed domain.

## 6. Status

### Prerequisites
- [x] Create the public GitHub repo (`Kloudspot-Crowd-Management`)
- [ ] Put the resume PDF on a shareable cloud link

### Build
- [x] Next.js + TypeScript + Tailwind project, dependencies, `.env.example`
- [x] Axios client, interceptors, error helpers, TanStack Query setup
- [x] Auth: login form, `middleware.ts` guard, `AuthProvider`, logout
- [x] App shell: sidebar (collapsible), topbar, site selector, day filter
- [x] Overview: three summary cards with comparisons, occupancy chart, demographics donut and timeline
- [x] Real-time: `useSocket`, live occupancy, alerts drawer filtered by site
- [x] Crowd Entries: paginated table with gender, entry, exit and dwell time
- [x] Splash, 404 and error pages; favicon and brand assets

### Verify
- [x] `tsc`, `eslint` and `next build` pass
- [x] Both test accounts log in; a wrong password returns 401; calls without a token return 401
- [x] All analytics and entries endpoints return 200; entries page 2 returns 11 rows, all with gender
- [x] CORS from the deployed domain works
- [x] Socket connects from the deployed origin and receives `alert` and `live_occupancy`
- [x] Deployed pages return 200 when signed in; unauthenticated visits redirect to `/login`

### Ship
- [x] README written, with the live URL
- [x] Pushed to the public GitHub repo
- [x] Deployed to Vercel with `NEXT_PUBLIC_API_BASE_URL` and `NEXT_PUBLIC_SOCKET_URL` set

### Submit
- [ ] Submit via the "Kloudspot Frontend Software Engineer Technical Assessment" form: live demo URL, GitHub repo link, resume link (deadline Thursday, December 17, 2026)

## 7. Known limitations

- The En / ع language toggle in the topbar is visual only; there is no translation or right-to-left layout.
- Staging data depends on the backend simulation, so charts can be empty when it is not running.

## 8. Definition of done

A user can log in, see live and historical occupancy, understand the demographic split, and inspect individual entry/exit records, all driven by the Swagger-defined APIs, deployed at a public URL with a public repo and README.
