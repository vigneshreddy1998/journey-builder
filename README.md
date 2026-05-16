# Journey Builder — Prefill Configuration UI

A React + TypeScript implementation of the Avantos Journey Builder coding challenge.

---

## Running Locally

**Prerequisites:** Node.js 18+

```bash
npm install
npm run dev        # → http://localhost:5173
npm test           # run all tests (40 tests across 3 suites)
npm run build      # production build
```

**Connecting a real API server**

By default the app runs against static mock data. To point it at a live mock server, create `.env.local`:

```env
VITE_API_BASE=http://localhost:3000
```

The app will then call `GET ${VITE_API_BASE}/action-blueprint-graph-get` and expects a response matching the `BlueprintGraph` type defined in `src/types/index.ts`.

---

## Architecture

```
src/
├── api/                    # Network layer — fetchBlueprintGraph()
├── context/
│   ├── BlueprintContext.tsx # React context + async state management
│   └── prefillReducer.ts   # Pure reducer for prefill mapping state
├── dataSources/            # Pluggable data source registry
│   ├── registry.ts         # Registration point — add sources here
│   ├── directParentForms.ts
│   ├── transitiveAncestorForms.ts
│   └── globalProperties.ts
├── utils/
│   └── dagUtils.ts         # Pure DAG traversal (no React dependency)
├── hooks/
│   └── index.ts            # useDataSourceGroups, useFocusTrap, useEscapeKey
├── types/
│   └── index.ts            # All domain interfaces
├── components/
│   ├── FormList/            # Sidebar — sorted list of forms
│   ├── PrefillPanel/        # Field mapping view for the selected form
│   ├── DataSourceModal/     # Tree modal for selecting a data element
│   └── ErrorBoundary/       # Class component error boundary
└── mocks/
    ├── mockGraph.ts         # Static mock matching the challenge DAG
    ├── handlers.ts          # MSW request handlers
    └── server.ts            # MSW node server (for test environment)
```

### Key design decisions

**Separation of concerns**
Graph traversal lives entirely in `utils/dagUtils.ts` as pure functions with no React dependency — independently testable without rendering anything. State lives in a context + reducer pattern, keeping components purely presentational.

**Pluggable data source registry**
The `DataSource` interface decouples what fields are available from how they're displayed. Each source is a pure function of `DataSourceContext → DataSourceGroup[]`. Adding a new source has zero impact on existing code.

**Immutable state via reducer**
`prefillReducer` is a pure function handling `SET_MAPPING`, `CLEAR_MAPPING`, and `RESET` actions. Each action returns a new object — no mutation. This makes the state predictable and trivially testable.

**Memoisation**
`sortedForms` is memoised in `BlueprintContext` (only recomputed when the graph changes). `DataSourceModal` search filtering is computed inline — fast enough at this scale and avoids premature optimisation.

---

## How to Add a New Data Source

This is a one-file change. No existing code needs to be modified.

### 1. Create `src/dataSources/myNewSource.ts`

```ts
import type { DataSource, DataSourceGroup } from '../types';

export const myNewSource: DataSource = {
  id: 'my-new-source',
  label: 'My New Source',

  getGroups(_context): DataSourceGroup[] {
    return [
      {
        id: 'my-new-source',
        label: 'My New Source',
        fields: [
          {
            id: 'mns-field-1',
            name: 'field_name',
            sourceId: 'my-new-source',
            sourceLabel: 'My New Source',
          },
        ],
      },
    ];
  },
};
```

If you need to use DAG context (e.g. to look up related forms), the `context` parameter provides `targetFormId`, `graph`, and the current `prefillMapping`.

### 2. Register it in `src/dataSources/registry.ts`

```ts
import { myNewSource } from './myNewSource';

export const DATA_SOURCE_REGISTRY: DataSource[] = [
  directParentFormsSource,
  transitiveAncestorFormsSource,
  actionPropertiesSource,
  clientOrgPropertiesSource,
  myNewSource,  // ← append here
];
```

The modal tree will automatically include the new source. Display order follows registry order.

---

## Testing

```bash
npm test                   # run all tests once
npm run test:watch         # watch mode
npm run test:coverage      # coverage report
```

**Test suites:**

| File | Coverage |
|------|----------|
| `dagUtils.test.ts` | `getDirectParentIds`, `getDirectParents`, `getTransitiveAncestors`, `topologicalSort` — including edge cases (empty graph, root nodes, unknown IDs) |
| `dataSources.test.ts` | Registry structure, each source's field resolution, `resolveDataSourceGroups` aggregation and empty-group filtering |
| `prefillReducer.test.ts` | All three actions, immutability, state preservation across fields/forms |

---

## Tech Stack

- **React 18** — functional components, hooks
- **TypeScript** — strict mode enabled
- **Vite** — dev server and bundler
- **Vitest** — unit test runner
- **MSW** — API mocking (node server for tests, browser service worker for dev)
- **CSS Modules** — scoped styles, no runtime overhead
