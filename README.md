# Hasiru – Agricultural Equipment Rental Platform

Hasiru connects farmers with nearby Custom Hiring Centres (CHCs) and equipment owners for renting agricultural machinery.

This project uses a **React + TypeScript + Vite** frontend, a **Node.js + Express** REST API backend, and a **MariaDB** (`hasiru_db`) relational database.

---

## Architecture

```text
React + Vite Frontend (src/)
        │  REST / JSON + JWT Bearer Token
        ▼
Express Backend API (backend/)
        │  mysql2/promise (parameterized queries)
        ▼
MariaDB Database (hasiru_db - 6 InnoDB tables)
```

- **Auth:** JWT (`jsonwebtoken`) + password hashing (`bcryptjs`)
- **Uploads:** `multer` storing images in `backend/uploads/` and serving them via `/uploads`
- **Database:** MariaDB 10.6+ / 11.x with `InnoDB` and foreign-key integrity

---

## Database Schema (`hasiru_db`)

```mermaid
erDiagram
    USERS ||--o{ EQUIPMENT : "owns (owner_id)"
    USERS ||--o{ RENTAL_REQUESTS : "requests (requester_id)"
    USERS ||--o{ EQUIPMENT_REVIEWS : "writes (user_id)"
    CHC_CENTRES ||--o{ EQUIPMENT : "hosts (chc_id)"
    EQUIPMENT_CATEGORIES ||--o{ EQUIPMENT : "categorizes (category_id)"
    EQUIPMENT ||--o{ RENTAL_REQUESTS : "rented_in (equipment_id)"
    EQUIPMENT ||--o{ EQUIPMENT_REVIEWS : "reviewed_in (equipment_id)"

    USERS {
        int user_id PK
        varchar name
        varchar email UK
        varchar phone
        varchar password_hash
        enum role
        varchar address
        int chc_id
        timestamp created_at
        timestamp updated_at
    }
    CHC_CENTRES {
        int chc_id PK
        varchar centre_name UK
        varchar address
        varchar district
        varchar state
        decimal latitude
        decimal longitude
        varchar contact_number
        timestamp created_at
    }
    EQUIPMENT_CATEGORIES {
        int category_id PK
        varchar category_name UK
        varchar description
    }
    EQUIPMENT {
        int equipment_id PK
        int owner_id FK
        int chc_id FK
        int category_id FK
        varchar equipment_name
        decimal rental_price
        enum price_unit
        varchar image_url
        enum availability_status
        varchar location
    }
    RENTAL_REQUESTS {
        int request_id PK
        int equipment_id FK
        int requester_id FK
        date start_date
        date end_date
        int rental_duration
        decimal total_price
        enum request_status
    }
    EQUIPMENT_REVIEWS {
        int review_id PK
        int equipment_id FK
        int user_id FK
        tinyint rating
        text comment
    }
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- MariaDB Server (local installation)

### 1. Initialize MariaDB Database
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p hasiru_db < database/seed.sql
```

### 2. Configure & Start Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your MariaDB password and a strong JWT_SECRET
npm install
npm run dev
```
The API runs on `http://localhost:5000`. Check health at `GET http://localhost:5000/api/health`.

### 3. Configure & Start Frontend
```bash
# From the repository root
cp .env.example .env
npm install
npm run dev
```
The frontend runs on `http://localhost:5173`.

---

## Environment Variables

### Backend (`backend/.env`)
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=hasiru_db
JWT_SECRET=replace_with_secure_random_secret
PORT=5000
CORS_ORIGIN=http://localhost:5173
```

### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:5000
```

---

## API Endpoints

### Auth
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login and receive JWT
- `GET /api/auth/me` — Get current authenticated user
- `POST /api/auth/logout` — Logout

### Users
- `GET /api/users/profile` — Get authenticated user's profile
- `PUT /api/users/profile` — Update authenticated user's profile

### CHC Centres
- `GET /api/chc` — List all CHC centres
- `GET /api/chc/:id` — Get CHC centre by ID

### Equipment
- `GET /api/equipment` — List equipment (supports `?chc_id=`, `?owner_email=`, `?category=`, `?status=`)
- `GET /api/equipment/:id` — Get single equipment item
- `POST /api/equipment` — Create equipment (auth required)
- `PUT /api/equipment/:id` — Update equipment (owner or Admin)
- `DELETE /api/equipment/:id` — Delete equipment (owner or Admin)

### Rental Requests
- `POST /api/rentals` — Create rental request (auth required)
- `GET /api/rentals` — List rental requests (supports `?owner_email=`, `?requester_email=`)
- `GET /api/rentals/:id` — Get single rental request
- `PUT /api/rentals/:id/status` — Update status & equipment availability in a transaction (auth required)

### Reviews
- `GET /api/reviews/:equipmentId` — List reviews for an equipment item
- `POST /api/reviews` — Submit a review (auth required, rating 1–5)

### Image Uploads
- `POST /api/upload` — Upload an image (`multipart/form-data`, field `file`, max 5 MB, JPEG/PNG/WebP/GIF)

---

## Demo Credentials

All seeded demo accounts use the password: **`Password@123`**

| Role | Email |
|---|---|
| Admin | `admin@hasiru.in` |
| Equipment Owner | `ravi@gkvk.in` |
| Equipment Owner | `suresh@uddurkaval.in` |
| Equipment Owner | `mohan@doddaballapura.in` |
| Equipment Owner | `anjali@dalasanuru.in` |
| Farmer | `kiran@farmer.in` |
| Farmer | `deepa@farmer.in` |

---

## Viewing Database Tables (DBMS Demo)

Connect to MariaDB using the app user from `backend/.env`:
```cmd
"C:\Program Files\MariaDB 13.1\bin\mariadb.exe" -h 127.0.0.1 -u hasiru_app -p hasiru_db
```

Once connected, run the formatted view script to display all 6 tables cleanly plus a combined `JOIN` view:
```sql
SOURCE C:/BFB/Hasiru/database/view_tables.sql;
```

Or run individual commands:
```sql
SHOW TABLES;
DESCRIBE equipment;
SELECT * FROM equipment ORDER BY created_at DESC LIMIT 5\G
```
