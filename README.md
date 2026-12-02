# DrAppt

DrAppt is a local-first doctor appointment scheduling application built on the MERN stack (MongoDB, Express, React, Node.js). A patient can register, sign in, browse doctors by specialty, inspect free and taken time slots for a chosen date, book an open slot, and view or cancel their own appointments.

## Architecture

Both the backend (`server/`) and frontend (`client/`) follow a **feature-first architecture**. Each domain capability is self-contained with its own model, validation, service, controller, routes, or UI components, while cross-cutting concerns live in `shared/` and `config/`.

```
drappt/
├── server/
│   ├── src/
│   │   ├── config/                 # Environment and database connection
│   │   ├── shared/                 # Auth middleware, central error handler, AppError, validation helpers
│   │   ├── features/
│   │   │   ├── auth/               # User model, register/login validation, service, controller, routes
│   │   │   ├── doctors/            # Doctor model, seed data, service, controller, routes
│   │   │   └── appointments/       # Appointment model, slot conflict logic, service, controller, routes
│   │   ├── app.js                  # Express application wiring
│   │   ├── server.js               # HTTP server entrypoint
│   │   └── seed.js                 # Local database seeder
│   ├── tests/                      # Jest + Supertest API integration tests
│   ├── .env.example
│   └── package.json
└── client/
    ├── src/
    │   ├── shared/                 # Axios client, auth context, protected route, UI primitives, icons
    │   ├── features/
    │   │   ├── auth/               # Login and registration views and API module
    │   │   ├── doctors/            # Doctors directory, specialty filter, doctor detail and slot picker
    │   │   ├── appointments/       # Patient appointments list and cancellation flow
    │   │   └── not-found/          # 404 fallback page
    │   ├── styles/                 # Design tokens and base stylesheet
    │   ├── App.jsx                 # Route definitions and layout shell
    │   └── main.jsx                # React entrypoint
    ├── tests/                      # React Testing Library component tests
    └── package.json
```

## Key Design Decisions

- **Double-booking prevention**: The `Appointment` collection defines a partial unique index on `{ doctorId: 1, date: 1, time: 1 }` filtered to `{ status: 'booked' }`. Concurrent requests for the same slot fail deterministically with MongoDB duplicate key error `11000`, which the API maps to HTTP `409` (`Slot already booked`). Cancelled appointments leave the partial index so the slot immediately becomes available again while preserving booking history.
- **Central error handling**: All synchronous and asynchronous errors pass through a single Express error middleware that formats responses as `{ "error": "<message>" }` without leaking stack traces.
- **Local-only execution**: Runs completely offline against local MongoDB (`mongodb://127.0.0.1:27017/drappt`), using system fonts and bundled SVG icons with zero external CDNs or third-party services.

## Local Setup

### Prerequisites

- Node.js (v18 or newer)
- MongoDB Community Server running locally on port `27017`

### 1. Server Setup

```bash
cd server
cp .env.example .env
npm install
npm run seed
npm run dev
```

The Express API listens on `http://localhost:5000`.

### 2. Client Setup

```bash
cd client
npm install
npm run dev
```

The Vite development server runs on `http://localhost:5173`.

## API Endpoints

All endpoints except `/api/auth/register` and `/api/auth/login` require an `Authorization: Bearer <token>` header.

| Method | Endpoint | Auth | Purpose | Success |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | No | Create a patient account | `201` |
| POST | `/api/auth/login` | No | Authenticate and receive JWT | `200` |
| GET | `/api/doctors?specialty=` | Yes | List doctors with optional specialty filter | `200` |
| GET | `/api/doctors/:id/slots?date=YYYY-MM-DD` | Yes | View free and taken slots for a date | `200` |
| POST | `/api/appointments` | Yes | Book a free slot | `201` |
| GET | `/api/appointments/me` | Yes | List authenticated patient appointments | `200` |
| PATCH | `/api/appointments/:id/cancel` | Yes | Cancel own booked appointment | `200` |

## Testing

### Server Tests (Jest + Supertest)

Uses a separate local test database (`mongodb://127.0.0.1:27017/drappt_test`).

```bash
cd server
npm test
npm run test:coverage
```

### Client Tests (Vitest + React Testing Library)

```bash
cd client
npm test
```
