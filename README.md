# Transport Shipment Tracker

## Project overview

This project is a Vue 3 take-home app for tracking mocked transport shipments. It includes a shipment list view, a shipment detail view, transporter assignment, and deterministic real-time transport status updates.

## Tech stack

- Vue 3 with Composition API and `<script setup>`
- TypeScript
- Vite
- Pinia
- Vue Router
- Tailwind CSS v4
- Vitest with jsdom

## Project structure

```text
src/
  __tests__/
    shipmentAssignment.test.ts
    shipmentRealtime.test.ts
  assets/
    main.css
  pages/
    ShipmentDetailPage.vue
    ShipmentsListPage.vue
  router/
    index.ts
  services/
    mockData.ts
    shipmentService.ts
  stores/
    shipmentStore.ts
  types/
    shipment.ts
    transporter.ts
  App.vue
  main.ts
```

Key files:

- `src/router/index.ts`: named route setup for the list and detail pages
- `src/stores/shipmentStore.ts`: shared Pinia store for shipments, transporters, assignment, and realtime control
- `src/services/mockData.ts`: seeded shipment and transporter records
- `src/services/shipmentService.ts`: mocked async service layer with deterministic delays and validation rules
- `src/__tests__/shipmentAssignment.test.ts`: assignment success and validation coverage
- `src/__tests__/shipmentRealtime.test.ts`: deterministic real-time status progression coverage

## Routes overview

### `/`

Shipment list page. Shows seeded shipments with shipment ID, origin, destination, assignment status, and a link to the detail page.

### `/shipments/:id`

Shipment detail page. Shows route, vehicle type, transport status, assignment status, assigned transporter details, and the transporter assignment form. Unknown IDs render an explicit not-found state instead of redirecting.

## Local setup and run

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal.

## Test and build commands

```bash
npm run test -- --run
npm run build
```

Available scripts from `package.json`:

- `npm run dev`
- `npm run test -- --run`
- `npm run build`
- `npm run typecheck`

## App behavior notes

- Shipment and transporter data are loaded from mocked seeded records in `src/services/mockData.ts`.
- The mocked service layer uses a fixed 300ms async delay for list, detail, assignment, and status update calls.
- Real-time shipment updates are deterministic. `App.vue` starts a single interval, and every 3000ms the store advances shipment transport status in this order: `Pending` -> `In Transit` -> `Delivered`.
- Once a shipment reaches `Delivered`, it remains there on later ticks.
- Transport status updates do not change assignment status.
- Transporter assignment allows reassignment. A valid submission replaces any previous `assignedTransporterId`.
- Assignment validation blocks empty transporter selection in the detail page, and the service layer also rejects empty, invalid, unavailable, and unknown shipment inputs with deterministic errors.

## Assumptions

- Data is mocked. There is no backend or live API.
- State resets on refresh because shipment and transporter data are stored in memory.
- Reassignment is allowed and overwrites the current transporter without a confirmation step.

## Non-goals

- No backend, database, authentication, or deployment flow
- No persistence across refreshes
- No pagination, search, filtering, or analytics
- No random real-time behavior
- No extra admin tooling or third-party UI component library
