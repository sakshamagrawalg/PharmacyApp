# ABC Pharmacy — Medicine Tracker

A single-page application for tracking medicine inventory, expiry, and stock levels.

- **Backend:** ASP.NET Core 8 Web API, JSON-file storage
- **Frontend:** React 19 + TypeScript (Vite)

## Project structure

```
PharmacyApp/
├── backend/
│   ├── PharmacyApi/            # Web API project
│   │   ├── Controllers/        # MedicinesController (CRUD + search)
│   │   ├── Models/             # Medicine entity + DTOs
│   │   ├── Services/           # JSON-file persistence (thread-safe)
│   │   ├── Data/medicines.json # Seed data / runtime data store
│   │   └── Program.cs
│   ├── PharmacyApi.Tests/      # xUnit unit tests for the service layer
│   └── PharmacyApi.sln
└── frontend/
    ├── src/
    │   ├── api/medicineApi.ts       # Typed fetch client
    │   ├── hooks/useMedicines.ts    # Data + search state
    │   ├── components/              # SearchBar, MedicineGrid, AddMedicineForm
    │   └── types/Medicine.ts
    └── vite.config.ts               # Dev proxy: /api -> backend
```

## How it meets the requirements

| Requirement | Where |
|---|---|
| Grid of medicines (Notes excluded) | `MedicineGrid.tsx` |
| Red background — expiry < 30 days | `row-expiring` class, driven by server-computed `isExpiringSoon` |
| Yellow background — quantity < 10 | `row-low-stock` class, driven by server-computed `isLowStock` |
| Search by name/brand (good to have) | `SearchBar.tsx` + `GET /api/medicines?search=` (debounced) |
| Add medicine | `AddMedicineForm.tsx` + `POST /api/medicines` |
| .NET Core API | `backend/PharmacyApi` |
| JavaScript framework of choice | React + TypeScript |
| Data stored in JSON server-side | `Data/medicines.json`, written atomically via a temp-file swap |

The expiry/low-stock flags are computed **on the server** (`MedicineResponseDto`), not duplicated in
frontend logic — one source of truth for the business rule, and the UI can't drift out of sync with it.

## Running locally

### 1. Backend (needs .NET 8 SDK)

```bash
cd backend
dotnet restore
dotnet run --project PharmacyApi
```

The API starts on `http://localhost:5220` with Swagger UI at `http://localhost:5220/swagger`.

Run the tests:

```bash
dotnet test
```

### 2. Frontend (needs Node 18+)

```bash
cd frontend
npm install
npm run dev
```

Opens on `http://localhost:5173`. Requests to `/api/*` are proxied to the backend automatically
(see `vite.config.ts`) — no CORS setup needed in dev.

### Production build

```bash
cd frontend
npm run build   # outputs to frontend/dist
```

Set `VITE_API_BASE_URL` (see `.env.example`) if the API isn't served from a relative `/api` path.

## API endpoints

| Method | Route | Description |
|---|---|---|
| GET | `/api/medicines` | List all medicines |
| GET | `/api/medicines?search=term` | Filter by name or brand |
| GET | `/api/medicines/{id}` | Get one medicine |
| POST | `/api/medicines` | Add a medicine |
| PUT | `/api/medicines/{id}` | Update a medicine |
| DELETE | `/api/medicines/{id}` | Delete a medicine |

## Design notes

- **Concurrency-safe JSON storage:** `JsonMedicineService` serializes all reads/writes behind a
  `SemaphoreSlim` and writes via a temp-file + atomic rename, so concurrent requests can't corrupt
  the file or race on id assignment — a real risk with plain file I/O under load.
- **Validation:** Data-annotation validation runs server-side (`ModelState` → `ValidationProblem`)
  as the source of truth; the frontend adds the same checks client-side for instant feedback and
  maps any server-side field errors back onto the form.
- **Optimistic delete with rollback:** the grid removes a row immediately on delete and restores it
  if the API call fails, so the UI feels fast without lying about failures.
- **Debounced search:** search queries hit the API 300ms after the user stops typing, with stale
  in-flight responses discarded so a fast typer never sees an out-of-order result flash by.
