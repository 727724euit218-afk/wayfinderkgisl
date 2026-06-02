# Campus WayFinder — Backend

Node.js + Express + PostgreSQL REST API for the WayFinder campus navigation app.

---

## Prerequisites

- **Node.js** ≥ 18
- **PostgreSQL** ≥ 14 installed and running locally

---

## Quick Setup

### 1. Install PostgreSQL (if not installed)

Download from: https://www.postgresql.org/download/windows/

During installation:
- Set a password for the `postgres` user (use `root` to match this project's `.env`)
- Keep the default port `5432`
- Add PostgreSQL bin to your PATH when prompted (or add manually: `C:\Program Files\PostgreSQL\<version>\bin`)

---

### 2. Create the Database

Open a new terminal (after PostgreSQL is installed) and run:

```bash
psql -U postgres -c "CREATE DATABASE wayfinder_db"
```

Or use **pgAdmin** (installed alongside PostgreSQL):
- Right-click "Databases" → Create → Database → name it `wayfinder_db`

---

### 3. Configure Environment

The `.env` file is already configured with your password:

```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=wayfinder_db
DB_USER=postgres
DB_PASSWORD=root
```

---

### 4. Install Dependencies

```bash
npm install
```

---

### 5. Run Database Migrations

Creates all required tables (`locations`, `buildings`, `location_categories`, `navigation_routes`, `qr_codes`, etc.):

```bash
node migrate.js
```

---

### 6. (Optional) Seed Sample Data

```bash
node seed.js
```

---

### 7. Start the Server

**Development (auto-restart on changes):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Server starts at: **http://localhost:5000**

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| GET | `/locations` | All visible campus locations |
| GET | `/locations/:id` | Single location |
| POST | `/locations` | Create location |
| PUT | `/locations/:id` | Update location |
| GET | `/buildings` | All buildings/blocks |
| GET | `/categories` | Location categories |
| GET | `/navigation-routes` | Saved nav routes |
| GET | `/dashboard/stats` | Admin stats |
| GET | `/qr-codes` | QR code data |

---

## Frontend Integration

The Vite frontend at `wayfinder-frontend/` proxies `/api/*` → `http://localhost:5000/*`.

To run both together:

```bash
# Terminal 1 — Backend
cd wayfinder-backend
npm run dev

# Terminal 2 — Frontend
cd wayfinder-frontend
npm run dev
```

The frontend auto-falls back to local `campusData.js` if the backend is offline.
