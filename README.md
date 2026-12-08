# MediSlot — Doctor Appointment & Consultation Portal

Full-stack MERN application (`React + Vite`, `Express`, `MongoDB + Mongoose`) for booking in-person and video consultations with role-based access control, in-memory caching, and event-driven asynchronous SMS reminders.

---

## Project Structure

```text
├── backend/
│   ├── config/constants.js
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/cache.js
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── utils/api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   └── index.html
├── .env.example
└── README.md
```

---

## Setup & Run Instructions

### 1. Backend (`/backend`)
1. Navigate to `/backend` and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create `backend/.env` using `backend/.env.example` and add your MongoDB Atlas `MONGO_URI`:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/medislot?retryWrites=true&w=majority
   JWT_SECRET=medislot_exam_jwt_secret_2026
   JWT_EXPIRES_IN=1h
   ```
3. Seed sample doctors (including 1 unavailable doctor) and test accounts:
   ```bash
   npm run seed
   ```
   Seeded credentials:
   - **Patient:** `patient@medislot.com` / `Patient@123`
   - **Doctor:** `doctor@medislot.com` / `Doctor@123`
4. Start the Express server:
   ```bash
   npm start
   ```

### 2. Frontend (`/frontend`)
1. Navigate to `/frontend` and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Ensure `frontend/.env` has:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
3. Start the Vite dev server (or build for production):
   ```bash
   npm run dev
   npm run build
   ```

---

## Business Rules

- **Allowed Time Slots (8):** `09:00 AM`, `10:00 AM`, `11:00 AM`, `12:00 PM`, `02:00 PM`, `03:00 PM`, `04:00 PM`, `05:00 PM`
- **Fee Calculation Rule:**
  - `in-person`: 100% of `doctor.consultationFee`
  - `video`: 80% of `doctor.consultationFee` (20% discount, computed server-side and derived during render on the frontend)

---

## Richardson Maturity Model

**Level Reached: Level 2 (HTTP Verbs + Resource URIs + Status Codes)**

The MediSlot API uses distinct resource-oriented URIs (`/api/v1/auth/*`, `/api/v1/doctors`, `/api/v1/appointments/*`), maps operations to standard HTTP methods (`GET`, `POST`, `PATCH`), and returns semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement Level 3 HATEOAS hypermedia links in response payloads.

---

## Lazy Loading Bundle Size Comparison (`npm run build`)

| Build Configuration | Main JS Bundle (`index-*.js`) | Separate `DoctorPanel` Chunk |
| :--- | :--- | :--- |
| **Before `React.lazy` (eager import)** | ~195.29 kB (combined) | None (bundled in main) |
| **After `React.lazy` + `Suspense`** | **192.57 kB** (gzip: 61.38 kB) | **2.72 kB** (gzip: 1.17 kB) |

---

## Cache Response-Time Evidence (`GET /api/v1/doctors`)

> Record your 3 `X-Cache: MISS` and 3 `X-Cache: HIT` response times from Postman after connecting your MongoDB Atlas `MONGO_URI`:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| **1** | _record in Postman_ | _record in Postman_ |
| **2** | _record in Postman_ | _record in Postman_ |
| **3** | _record in Postman_ | _record in Postman_ |
| **Average** | _avg ms_ | _avg ms_ |

**Interpretation:** `X-Cache: HIT` responses are served directly from `node-cache` in RAM, bypassing MongoDB network round-trips and query execution, which significantly reduces API latency compared to `X-Cache: MISS`.

---

## Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 Express instances behind a load balancer breaks **stateless service design** for in-memory primitives: (1) **`node-cache`** is local to each instance's RAM, so invalidating `'doctors:all'` on Instance A leaves stale data on Instances B and C—replace it with a shared **Redis** cache; (2) the in-process **`EventEmitter`** only fires listeners on the instance that handled `POST /appointments`, and crashes/restarts lose pending jobs—replace it with a durable message broker/queue such as **BullMQ (Redis)** or **RabbitMQ**; (3) the **`findOne` + `create` slot-clash check** has a TOCTOU race condition across concurrent instances—enforce a **MongoDB partial unique compound index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }` so the database atomically rejects double bookings.
