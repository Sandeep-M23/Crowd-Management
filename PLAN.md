# Kloudspot Crowd Management: Frontend Plan

Project name: **Kloudspot Crowd Management** (repo: `Kloudspot-Crowd-Management`, package name: `crowd-management-system`).

Kloudspot Frontend Software Engineer technical assessment. This is a plan only; no app code has been written.

## 1. Requirements (from the brief)

| Area | Requirement |
|---|---|
| Login | Email/login ID, masked password with visibility toggle, redirect to dashboard on success, inline error on failure |
| Overview dashboard | Live occupancy, today's footfall, average dwell time (with comparison indicators); occupancy time-series chart; demographics chart (male vs female, pie or time series) |
| Crowd Entries | Paginated table: visitor name, gender, entry time, exit time, dwell time |
| Real-time | Socket.IO events `alert` and `live_occupancy` (websocket transport) |
| Security | Protected pages need auth; tokens never logged or exposed |
| Performance / UX | Dashboard ~2-5 s; paginated table; desktop viewports (email also asks for responsive) |
| Deliverables | Live demo URL, public GitHub repo with README.md, resume link |

## 2. Stack and conventions

**Stack:** Next.js 15 (App Router), React 18, TypeScript, Tailwind CSS 3, shadcn/ui, axios, `js-cookie`, `react-hook-form` + `zod`, Recharts, `sonner`, `dayjs`, `lucide-react`, plus `socket.io-client` for real-time events. This is a fresh project created for this assignment, deployed as a static-friendly app on Vercel.

**Conventions I'll follow** (a clear, consistent structure that scales):
- **Folders:** route groups `app/(Auth)/...` and `app/(Main)/...`; `components/ui` (shadcn primitives), `components/shared` (reusable pieces, each with a `.types.ts` beside it), `components/block/<Page>/Sections/...` (page-specific). `utils/{apis,constants,helpers,forms,services}`, `@types/{api,pages,context}`, `context/<name>/index.tsx`, `hooks/`.
- **Pages:** thin `page.tsx` files that render a block component; `layout.tsx` only sets `metadata` from a `HEADER_TITLE` constant.
- **API layer:** one `handleXxx({ payload, setLoading })` function per call in `utils/apis/<area>/index.tsx`; it sets loading, calls the shared axios helpers, shows a toast where useful and returns the response. Components check `result?.status === 200`.
- **Loading state:** a `useLoading()` hook keyed by action name, plus plain `useState` for page data.
- **Types:** payload types in `@types/api`, entity types in `@types/pages`, shared helper types in `global.d.ts`.
- **Forms:** `react-hook-form` + `zodResolver`, schemas and defaults in `utils/forms`.
- **Style:** single quotes (including JSX `className='...'`), semicolons, 2-space indent, named exports, Tailwind utilities merged with `cn()`.
- **Comments:** short `//` lines above the code explaining why, plus JSX section markers like `{/* Pagination */}`; no JSDoc blocks.
- **State and auth:** React context for auth and the selected site, the token in a cookie, and `middleware.ts` for route protection.

**Foundations to build first** (small shared pieces):
- Axios client with a request interceptor that only attaches `Authorization` when a token exists, and a response handler that clears the session on a 401.
- A thin error handler that surfaces failures as `sonner` toasts.
- Constants for paths, cookie names and page titles; date helpers built on `dayjs`.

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
| Entries | `POST /analytics/entry-exit` | same + `pageNumber`, `pageSize` | `{totalRecords, totalPages, records[]}` |

Everything except login needs `Authorization: Bearer <token>`. Test accounts are in the invitation email; never commit the passwords.

## 4. Proposed structure

```
app/
  (Auth)/signin/{layout.tsx,page.tsx}        login
  (Main)/layout.tsx                          sidebar + topbar shell
  (Main)/overview/{layout.tsx,page.tsx}      dashboard
  (Main)/entries/{layout.tsx,page.tsx}       crowd entries
@types/
  api/{auth,analytics,sites}.types.ts        payload types
  pages/{overview,entries}.types.ts          entity types
  context/{auth,site}-context.types.ts
components/
  shared/                                    Pagination, DataTable, Loader, StatCard, PercentageIndicator
  block/Overview/Sections/{Summary,OccupancyChart,DemographicsChart,LiveAlerts}.tsx
  block/Entries/Sections/{EntriesTable}.tsx
  block/Layout/{Sidebar,Topbar}.tsx
context/{auth,site}/index.tsx                useAuth, useSite (selected site + timezone)
hooks/useSocket.tsx                          Socket.IO connection, alert + live_occupancy
utils/
  apis/{auth,analytics,sites}/index.tsx      handleUserLogin, handleFootfall, handleDwell, ...
  constants/others/{paths,cookies,header}.tsx
  forms/{schemas,defaults}/index.tsx         signIn zod schema
  helpers/others/date.tsx                    site-timezone today/yesterday ranges
middleware.ts                                redirect unauthenticated users to /signin
```

Key decisions:
- "Today" = local midnight in the site's timezone (from `/sites`) up to now; the comparison uses the same window shifted back one day.
- Overview fetches the analytics calls in parallel, refreshes about once a minute; the socket updates live occupancy and the alerts feed between refreshes.
- Entries use server-side pagination (20 per page), using a shared `Pagination` component with ellipsis page numbers.
- Token in a cookie via `COOKIES.AUTH_TOKEN`; 401 clears cookies and redirects (existing `clearCookies`).
- Charts via shadcn's `components/ui/chart.tsx` wrapper over Recharts.
- Every view has loading (skeleton), empty, and error states.

## 5. Open items to resolve first

1. **No data on staging.** Analytics return zeros and the socket is silent. `/api/sim/start` is rejected for both test accounts (role `user`). Ask Kloudspot to start the simulation or provide an admin account; until then, build against mock data behind a flag.
2. **Socket payload shape and URL are undocumented.** The brief's snippet uses `localhost:4000`; assume the staging host. Check the Figma comments. Write tolerant parsers and confirm once events flow.
3. **Figma prototype is not readable from here (still needed).** I need screenshots or the cURL notes from its comments to match the design.
4. **No gender field in the entries spec.** The brief wants a gender column; show a dash unless the live response includes it.
5. **Deadline.** The updated email says **Thursday, December 17, 2026** (the time of day is garbled in the email: "byto Submit"). Today is Dec 14, so there are about 3 days. Confirm the cut-off time with the recruiter and plan to deploy by Dec 16.
6. **Framework choice.** Plan assumes Next.js (static-friendly, deploys on Vercel). If you'd rather keep it a plain Vite SPA, say so.

## 6. Steps to complete the assignment

### Step 1: Prerequisites
- [ ] Reply to the recruiter: confirm the Dec 17 cut-off time, ask for the simulation to be started (or an admin account), ask for socket payload details.
- [ ] Get the Figma designs and cURL notes.
- [ ] Create a public GitHub repo (`Kloudspot-Crowd-Management`).
- [ ] Put your resume PDF on a shareable cloud link.

### Step 2: Scaffold
- [ ] Create the Next.js + TypeScript + Tailwind project and initialise shadcn/ui (new-york style); add the components needed (card, table, pagination, chart, skeleton, badge, form, input, button, sonner).
- [ ] Install `axios`, `js-cookie`, `react-hook-form`, `zod`, `@hookform/resolvers`, `recharts`, `sonner`, `dayjs`, `lucide-react`, `socket.io-client`.
- [ ] Add `.env.example` with `NEXT_PUBLIC_API_BASE_URL`.
- [ ] Add `global.d.ts` types (`TChildren`, `TSetActionLoading`) for shared helper types.
- [ ] Build the axios client, interceptor and `sonner` toast handling described in section 2.

### Step 3: Auth
- [ ] `PATH` constants (`/signin`, `/overview`, `/entries`), `HEADER_TITLE`, `COOKIES`.
- [ ] `handleUserLogin` in `utils/apis/auth`; zod sign-in schema and defaults.
- [ ] Sign-in page: email, masked password with show/hide, inline error message, redirect on success.
- [ ] `middleware.ts` guard and `AuthProvider`/`useAuth`; logout.

### Step 4: App shell
- [ ] Fill the `(Main)/layout.tsx` Sidebar and Topbar slots (Overview, Crowd Entries, logout).
- [ ] `SiteProvider` and site selector from `handleSites`; remember the choice.

### Step 5: Overview dashboard
- [ ] Summary cards: live occupancy, today's footfall, average dwell time, each with a "vs yesterday" indicator (`PercentageIndicator`).
- [ ] Occupancy chart and demographics chart (male vs female series, plus a pie for the daily split).
- [ ] `useSocket` hook: websocket transport, `alert` and `live_occupancy` handlers, filtered by selected site, cleanup on unmount.
- [ ] Live alerts panel (severity badge, action, zone, time).
- [ ] Periodic refresh.

### Step 6: Crowd Entries
- [ ] `handleEntries` with `pageNumber`/`pageSize`.
- [ ] Table: visitor, gender, zone, entry, exit ("Inside" when no exit), dwell.
- [ ] `Pagination` component; reset to page 1 when the site changes.

### Step 7: Polish
- [ ] Skeletons, empty and error states on every view.
- [ ] Responsive layout (desktop first, usable on mobile).
- [ ] Accessibility: labels, `aria-live` for alerts, focus styles, contrast.
- [ ] Confirm no token or credential is logged or committed.

### Step 8: Verify
- [ ] `npm run build` and `npm run lint` pass.
- [ ] Walk the flow: bad login shows an error, good login redirects, logged-out access to `/overview` redirects to `/signin`.
- [ ] Check against real data once the simulation is running; otherwise against mock data.
- [ ] Pagination, site switching, socket reconnect; dashboard loads in under 5 s.

### Step 9: Ship
- [ ] Write the README: overview, stack, setup and run, env vars, folder structure, decisions, known limitations.
- [ ] Push to the public GitHub repo.
- [ ] Deploy to Vercel; set `NEXT_PUBLIC_API_BASE_URL`; test the live URL end to end (login, dashboard, entries, sockets over `wss`).

### Step 10: Submit
- [ ] Submit via the "Kloudspot Frontend Software Engineer Technical Assessment" form: live demo URL, GitHub repo link, resume link.

## 7. Definition of done

A user can log in, see live and historical occupancy, understand the demographic split, and inspect individual entry/exit records, all driven by the Swagger-defined APIs, deployed at a public URL with a public repo and README.
