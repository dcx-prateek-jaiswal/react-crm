# React CRM Demo — Project Structure & Architecture

### Purpose (what this repo is)
- **A React + MUI demo “CRM-like” UI** built with **Vite** and **TypeScript**.
- **No real backend**: domain data (agents, products, orders) is **mocked** and persisted to **`localStorage`** via `src/services/*Service.ts`.
- Includes **Storybook** with **MSW** to mock HTTP for the Storybook “Taskbox” example.

---

### Tech stack (as configured)
- **Runtime**
  - **React 18** (`react`, `react-dom`)
  - **React Router v6** (`react-router-dom`) using `createBrowserRouter` + nested routes
  - **MUI v6** (`@mui/material`, `@mui/icons-material`, `@emotion/*`)
  - **Toolpad Core** (`@toolpad/core`) for `AppProvider`, `DashboardLayout`, `SignInPage`
  - **Helmet** (`react-helmet-async`)
  - **Charts** (`apexcharts`, `react-apexcharts`)
- **Tooling**
  - **Vite 5** + `@vitejs/plugin-react`
  - **TypeScript** (`tsconfig.json`, `tsconfig.vite.json`)
  - **ESLint**
  - **Storybook 8** (`@storybook/react-vite`, interactions addon, test runner)
  - **MSW** + `msw-storybook-addon` (for Storybook mocking)
- **State**
  - **Redux Toolkit** + `react-redux` exists, but is **primarily used for Storybook’s Taskbox demo** (`src/store/store.ts` + `src/components/sb/*`).

---

### Top-level repository layout
```text
/
  .storybook/                Storybook config (Vite-based) + MSW loader
  config/nginx.conf          SPA-friendly nginx config (history fallback)
  public/                    Static assets + MSW service worker file
  screenshots/               README images
  src/                       Application code (React + MUI + Toolpad)
  Dockerfile                 Build+serve container (currently outdated; see notes)
  index.html                 Vite entry HTML (loads /src/main.tsx)
  vite.config.ts             Vite config
  tsconfig*.json             TS configs
```

---

### `src/` structure (by responsibility)
```text
src/
  main.tsx                   App bootstrap + router definition
  App.tsx                    Toolpad AppProvider + global session context
  SessionContext.tsx         Session state (Toolpad Session) via React context

  pages/                     Route-level screens (views + forms)
  layouts/                   App shell(s) used by routes (Toolpad DashboardLayout)
  components/                Reusable UI and feature components
    controls/                Form controls (Input, Select, Checkbox, Button...)
    agent|order|product/...  Feature widgets (tables, toolbars, rows...)
    sb/                      Storybook “Taskbox” components (Redux example)
  services/                  Local “data access layer” (localStorage CRUD)
  _mock/                     Fake data generators / seeded datasets
  theme/                     A more complete MUI theme system (partially unused)
  routes/                    Small router helpers (useRouter/usePathname/RouterLink)
  utils/                     Formatting helpers
  stories/                   Storybook stories (incl. MSW + play functions)
```

---

### Runtime architecture (boot sequence)
1. **Browser loads** `index.html`, which loads `src/main.tsx`.
2. `src/main.tsx`:
   - Defines the **route tree** via `createBrowserRouter([...])`.
   - Mounts `<RouterProvider router={router} />` inside `<HelmetProvider />`.
3. The route tree uses:
   - Top-level **route `Component: App`** (`src/App.tsx`) to provide:
     - `SessionContext` (Toolpad session state)
     - Toolpad `AppProvider` (navigation + branding + theme + auth callbacks)
     - `<Outlet />` for nested routes
   - Nested **dashboard layout** `src/layouts/Dashboard.tsx` (Toolpad `DashboardLayout`)
   - Nested **page routes** under the layout: analytics overview, orders, products, blogs, agents, forms, and catch-all 404.

Key entry files:
- `src/main.tsx`: router + React root
- `src/App.tsx`: “app providers” + navigation + seeding services
- `src/layouts/Dashboard.tsx`: shell layout + `<Outlet />` for pages

---

### Routing (how navigation works)
Routing is configured in `src/main.tsx` using nested children:
- **`/`** → `App` → `Layout (Dashboard)` → page routes
- **`/sign-in`** → `SignInView`
- **`*`** routes → `NotFoundView`

Edit flows use route params + loaders:
- `edit-agent/:id` uses `agentLoader` from `src/pages/AgentForm.tsx`
- `edit-order/:id` uses `orderLoader` from `src/pages/OrderForm.tsx`

Loaders currently read from **`localStorage`** through `src/services/*Service.ts`.

Router utilities:
- `src/routes/hooks/use-router.ts`: small wrapper around `useNavigate`
- `src/routes/hooks/use-pathname.ts`: memoized `useLocation().pathname`
- `src/routes/components/RouterLink.tsx`: `Link` wrapper expecting `href`

---

### App shell & navigation (Toolpad)
`src/App.tsx` defines Toolpad navigation as a `Navigation` array:
- Entries with `segment: 'orders' | 'products' | ...` map to route segments.
- Branding uses a logo image from `src/assets`.

The dashboard chrome is provided by:
- `@toolpad/core/AppProvider` (in `App.tsx`)
- `@toolpad/core/DashboardLayout` + `@toolpad/core/PageContainer` (in `src/layouts/Dashboard.tsx`)

Toolbar account actions are customized via:
- `src/layouts/components/AccountPopover.tsx`

---

### Session & authentication (demo)
Authentication is “demo-only”:
- `src/SessionContext.tsx` holds `session` and `setSession`.
- `src/pages/SignInView.tsx` uses Toolpad’s `SignInPage` and sets session after a fake async check.
- `App.tsx` wires Toolpad `authentication={{ signIn, signOut }}` callbacks that navigate to `/sign-in`.

Practical implication:
- Session is UI-level only; there is no real token storage or API integration.

---

### Data layer (mock → localStorage → pages)
This repo’s “backend” is a local client-side persistence layer:

- **Seed data**:
  - `src/_mock/_data.ts` generates `_agents`, `_products`, `_orders`, etc.
  - `src/_mock/index.ts` re-exports mock data utilities.
- **Services**:
  - `src/services/*Service.ts` is the main “DAL”
  - Each service typically provides:
    - `init()` (seed localStorage)
    - `getAllItems()`, `getItemById(id)`
    - `addItem(data)`, `updateItem(data)`, `deleteItemById(id)`
    - sometimes `getItemsByPageNumber(page, pageSize)`
- **Seeding occurs on app load**:
  - `App.tsx` calls `agentService.init()`, etc.
  - This overwrites localStorage on module initialization (important for “demo reset” behavior).

Pages call services directly:
- Example: `AgentForm` uses `agentLoader` to load `edit-agent/:id`, then `service.updateItem(values)` on update.

---

### UI layer (components & pages)
- **Route-level pages** live in `src/pages/` and compose feature components.
- **Feature components** live under `src/components/<feature>/` (tables, toolbars, rows).
- **Form controls** are under `src/components/controls/` and `src/components/form/use-form.ts`.
- Global styles:
  - `src/index.css`
  - Some component-level CSS (e.g., chart/scrollbar/sb).

---

### Theme system
There are **two theme approaches** in the codebase:
- `src/App.tsx` uses a small `createTheme({ ... })` configuration.
- `src/theme/*` contains a more complete theme setup using `extendTheme` + `CssVarsProvider` (`src/theme/theme-provider.tsx`), which appears **not currently wired into `main.tsx`**.

If you want a single source of truth, consider standardizing on one of them (Toolpad can work with either, but you typically want one theme pipeline).

---

### Storybook + MSW + Redux (Taskbox example)
Storybook is configured in `.storybook/`:
- `.storybook/main.ts`: story discovery + addons
- `.storybook/preview.ts`: imports `src/index.css`, initializes MSW, and registers `mswLoader`

Taskbox demo:
- `src/store/store.ts`: Redux Toolkit store + `fetchTasks` thunk (JSONPlaceholder)
- `src/components/sb/*`: UI for Taskbox that uses `useDispatch`/`useSelector`
- `src/stories/InboxSceen.stories.tsx`: uses `msw` handlers to mock the JSONPlaceholder endpoint, and includes interaction tests (`play` function)

Important: this Redux store is **not mounted in the main app** (`src/main.tsx` does not wrap the app in `<Provider />`).

---

### Build, lint, and deployment
- **Dev**: `yarn dev` (Vite)
- **Build**: `yarn build` runs `tsc && vite build` (Vite outputs to `dist/` by default)
- **Preview**: `yarn preview`
- **Storybook**: `yarn storybook`
- **Storybook tests**: `yarn test-storybook`

Deployment options present:
- Static build can be served by any static host.
- `config/nginx.conf` supports SPA routing (`try_files ... /index.html`).

Containerization note:
- `Dockerfile` currently uses **`node:12-slim`** and copies from **`/build`** to nginx.
  - This is inconsistent with `package.json` (`engines.node >= 22`) and Vite’s default output (`dist/`).
  - Treat the Dockerfile as **legacy** unless updated.

---

### Type strategy (and “TODO” typing)
Global types are declared in `src/index.d.ts`:
- `declare type TODO = any` is used across the repo for placeholders.
- Domain types are globally declared: `Agent`, `Order`.

This makes prototyping fast, but it also:
- hides type errors (everything becomes `any`)
- makes refactors riskier

---

### Known inconsistencies / tech debt (observed)
- **Dockerfile is out of date** (Node 12 + `/build` output path).
- `SessionContext` default value sets `session: {}` even though the type is `Session | null`.
- Some components cast props as `TODO` (e.g., `DashboardLayout` `slots` typing), which can mask runtime mistakes.
- `src/index.d.ts` contains an `@emotion/styled` module augmentation referencing a missing `src/myTheme` file.

---

### Where to start reading code (recommended map)
- **Boot + routing**: `src/main.tsx`
- **App providers + navigation**: `src/App.tsx`
- **Shell layout**: `src/layouts/Dashboard.tsx`
- **Data services**: `src/services/*Service.ts`
- **Mock data**: `src/_mock/_data.ts`
- **Pages**: `src/pages/*View.tsx` and `src/pages/*Form.tsx`
- **Storybook setup**: `.storybook/preview.ts`, `src/stories/*`

