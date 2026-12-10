# Blinkit Clone — Angular 19

Grocery-delivery storefront with a shopper flow (browse → cart) and an admin
flow (manage categories and products). Built on Angular 19 with standalone
components, signals and NgRx Signal Store.

## Run it

```bash
npm install
npm start          # http://localhost:4200, talks to http://localhost:3000/
npm run build      # production build, talks to the deployed API
npm test           # store unit tests (Karma + Jasmine)
```

## API URL

The base URL lives only in the environment files:

| File | Used by | `apiUrl` |
| --- | --- | --- |
| `src/environments/environment.ts` | `ng build` (production) | deployed Render API |
| `src/environments/environment.development.ts` | `ng serve` | `http://localhost:3000/` |

Services call relative paths from `core/config/api-endpoints.ts`;
`apiUrlInterceptor` prefixes them with `environment.apiUrl`.

## Structure

```
src/app
├── app.config.ts          providers: zoneless, router, http, app initializer
├── app.routes.ts          lazy routes (loadComponent / loadChildren)
├── core/
│   ├── config/            API endpoint paths
│   ├── guards/            functional guards: authGuard, adminGuard, guestGuard
│   ├── interceptors/      apiUrlInterceptor
│   ├── models/            typed API models
│   ├── services/          thin HttpClient wrappers (no state)
│   └── utils/             localStorage + error helpers
├── store/                 NgRx Signal Stores — all app state
│   ├── auth.store.ts      user/admin session, persisted to localStorage
│   ├── cart.store.ts      cart items, totals; follows the signed-in user
│   ├── catalog.store.ts   categories + products for the shopper
│   ├── admin.store.ts     admin create/edit operations
│   └── features/          withRequestStatus() reusable store feature
├── shared/components/     header, native <dialog> modal
├── home/  admin/  catalog/  user-auth/   feature pages (+ *.routes.ts)
```

## Angular 19 features in use

- Standalone components everywhere (no NgModules), `bootstrapApplication`
- `provideExperimentalZonelessChangeDetection()` — no zone.js
- Signals: `signal`, `computed`, `linkedSignal`, `effect`, `afterRenderEffect`
- `rxResource` for the admin product list
- Signal inputs/outputs and queries: `input()`, `input.required()`, `output()`, `viewChild()`
- Router: `withComponentInputBinding()` (route/query params → inputs),
  `withViewTransitions()`, route `title`, functional guards
- `provideHttpClient(withFetch(), withInterceptors(...))`, functional interceptor
- `provideAppInitializer()`
- Built-in control flow `@if` / `@for` / `@empty`, `@let`, `@defer`
- `inject()` instead of constructor injection, typed `NonNullableFormBuilder` forms
- esbuild `application` builder
- NgRx Signal Store: `signalStore`, `withState`, `withComputed`, `withMethods`,
  `withHooks`, `rxMethod`, custom `signalStoreFeature`
