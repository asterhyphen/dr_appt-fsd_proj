# DrAppt

DrAppt is a local-first doctor appointment scheduling demo prototype built on the MERN stack (MongoDB, Express, React, Node.js). A patient can register, sign in, browse doctors by specialty, inspect free and taken time slots for a chosen date, book an open slot, and view or cancel their own appointments.

## Architecture

Both the backend (`server/`) and frontend (`client/`) follow a **feature-first architecture** built around straightforward MERN fundamentals. Each domain capability is self-contained inside `features/`, while cross-cutting utilities and middleware live in `shared/` and `config/`.

```
drappt/
├── server/
│   ├── src/
│   │   ├── config/                 # Environment configuration and Mongoose connection helper
│   │   ├── shared/                 # Auth middleware, central error handler, AppError, validation utils
│   │   ├── features/
│   │   │   ├── auth/               # User model, register/login controller, routes
│   │   │   ├── doctors/            # Doctor model, idempotent seed, doctors/slots controller, routes
│   │   │   └── appointments/       # Appointment model, booking/listing/cancel controller, routes
│   │   ├── app.js                  # Express app wiring
│   │   ├── server.js               # HTTP server entrypoint
│   │   └── seed.js                 # Local database seed CLI
│   ├── tests/                      # Jest + Supertest API tests (uses drappt_test DB)
│   ├── .env.example
│   ├── jest.config.js
│   └── package.json
└── client/
    ├── src/
    │   ├── shared/                 # Axios HTTP client, AuthContext, ProtectedRoute, UI primitives, inline SVG icons
    │   ├── features/
    │   │   ├── auth/               # Login and registration screen and API module
    │   │   ├── doctors/            # Doctors directory, specialty filter, doctor detail and slot picker
    │   │   ├── appointments/       # Patient appointments list and cancellation flow
    │   │   └── not-found/          # 404 fallback screen
    │   ├── styles/                 # Light-mode CSS design tokens, dot-field surface, and transition primitives
    │   ├── App.jsx                 # Router and application shell
    │   └── main.jsx                # React entrypoint
    ├── tests/                      # Vitest + React Testing Library component tests
    ├── .env.example
    ├── vite.config.js
    └── package.json
```

## Key Design Decisions

- **Simple MERN demo authentication**: Kept intentionally free of hashing or encryption for demo clarity. Passwords are validated on input and omitted from all API responses, and sign-in returns the user record ID as a bearer token stored in `localStorage` and verified by `authMiddleware` via MongoDB lookup.
- **Double-booking prevention**: The `Appointment` collection defines a partial unique index on `{ doctorId: 1, date: 1, time: 1 }` filtered to `{ status: 'booked' }`. Concurrent requests for the same slot fail deterministically with MongoDB duplicate key error `11000`, which the API returns as HTTP `409` (`{ "error": "Slot already booked" }`). Cancelled appointments drop out of the partial index so the slot immediately becomes available again while preserving history.
- **Central error handling**: All errors flow into a single Express error middleware that returns `{ "error": "<message>" }` with the matching status code (`400`, `401`, `403`, `404`, `409`, or `500`) without exposing stack traces.
- **Local-only execution**: Runs offline against local MongoDB (`mongodb://127.0.0.1:27017/drappt`) using locally bundled `DM Sans` and `JetBrains Mono` fonts (`@fontsource`), plain CSS design tokens, and bundled inline SVG icons with no external CDNs or third-party services.

## Application Flow

1. **Authenticate (`/login` or `/register`)**: A patient creates an account or signs in. The API returns the user profile and bearer token, which are saved to `localStorage` via `AuthContext`. Unauthenticated visits to protected routes redirect to `/login`.
2. **Browse Doctors (`/doctors`)**: Authenticated patients view seeded doctors, filter by specialty (`GET /api/doctors?specialty=`), and open any specialist's schedule.
3. **Pick Date and Book Slot (`/doctors/:id`)**: Choosing a date queries `GET /api/doctors/:id/slots?date=YYYY-MM-DD`, displaying each consultation time as `Free` or `Taken`. Selecting a free slot and confirming sends `POST /api/appointments` (`201` on success, `409` inline alert if already taken).
4. **Manage Appointments (`/appointments`)**: Patients view their own bookings (`GET /api/appointments/me`) and can cancel a booked visit (`PATCH /api/appointments/:id/cancel`), immediately releasing that time slot for future bookings.

## Local Setup

### Prerequisites

- Node.js (v18 or newer)
- MongoDB Community Server running locally on `127.0.0.1:27017`

### 1. Server Setup

```bash
cd server
cp .env.example .env
npm install
npm run seed
npm run dev
```

The Express API listens on `http://localhost:5000`.

Note for macOS users: macOS Control Center (AirPlay Receiver) listens on port `5000` by default and returns HTTP `403` on requests to `localhost:5000`. Either disable AirPlay Receiver in System Settings (General -> AirDrop & Handoff -> AirPlay Receiver) or set `PORT=5001` in `server/.env` and `VITE_API_URL=http://localhost:5001/api` in `client/.env`.

### 2. Client Setup

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Specification

All endpoints except `/api/auth/register` and `/api/auth/login` require an `Authorization: Bearer <token>` header.

| Method | Endpoint | Auth | Purpose | Success |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | No | Create a patient account | `201` |
| POST | `/api/auth/login` | No | Authenticate and receive token | `200` |
| GET | `/api/doctors?specialty=` | Yes | List doctors with optional specialty filter | `200` |
| GET | `/api/doctors/:id/slots?date=YYYY-MM-DD` | Yes | View free and taken slots for a date | `200` |
| POST | `/api/appointments` | Yes | Book a free slot | `201` |
| GET | `/api/appointments/me` | Yes | List authenticated patient appointments | `200` |
| PATCH | `/api/appointments/:id/cancel` | Yes | Cancel own booked appointment | `200` |

## Sample Responses

### Successful Booking (`201 Created`)

```json
{
  "appointment": {
    "id": "6b102df128fc6227dfa5ca72",
    "userId": "6b102df028fc6227dfa5ca6b",
    "doctorId": "6b1029872e50017ea59e80d2",
    "doctor": {
      "id": "6b1029872e50017ea59e80d2",
      "name": "Dr. Ananya Rao",
      "specialty": "Cardiology",
      "experienceYears": 14
    },
    "date": "2026-12-20",
    "time": "10:00",
    "status": "booked",
    "createdAt": "2026-12-02T14:40:49.361Z"
  }
}
```

### Double-Booking Conflict (`409 Conflict`)

```json
{
  "error": "Slot already booked"
}
```

## Testing

### Server Tests (Jest + Supertest)

Runs against the separate local test database `mongodb://127.0.0.1:27017/drappt_test` and covers scenarios T1 through T11, simultaneous double-booking requests, and all HTTP error paths (`400`, `401`, `403`, `404`, `409`, `500`).

```bash
cd server
npm test
npm run test:coverage
```

Observed coverage across controllers and middleware (`20/20` tests passing across 4 suites):

- Statements: `99.41%`
- Branches: `92.98%`
- Functions: `100%`
- Lines: `99.4%`

### Client Tests (Vitest + React Testing Library)

Covers form validation, registration/token storage, free/taken slot rendering, `409` conflict inline alerts, and protected route redirects (`5/5` tests passing across 3 suites).

```bash
cd client
npm test
```
