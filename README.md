<div align="center">

# 🚗 DriveProof

### GPS Trip Tracking & Driving Analytics Backend

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express_5-000000?style=flat&logo=express&logoColor=white)](https://expressjs.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)](https://postgresql.org)
[![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=flat&logo=jsonwebtokens&logoColor=white)](https://jwt.io)

*A REST API backend for recording GPS trips, tracking driving behavior, and computing driving scores*

</div>

---

## 🔍 About

DriveProof is a **Node.js + PostgreSQL backend** that powers a GPS trip tracking application. It records real-time trip points from a mobile/web frontend, computes live driving analytics (speed, overspeed events), and produces a **driving score** at the end of each trip — similar to telematics systems used by insurance companies.

---

## ✨ Features

- 🔐 **JWT Authentication** — Register, login, protected routes
- 🗺️ **Trip Lifecycle** — Start → record GPS points → end trip
- 📍 **Real-time GPS Recording** — Latitude, longitude, speed per point
- 📊 **Live Analytics** — Average speed, max speed, overspeed count updated per point
- 🏆 **Driving Score** — 100-point score, −10 per overspeed (>80 km/h)
- 📋 **Trip History** — Fetch all user trips with full analytics
- 🛡️ **Protected Routes** — All trip endpoints require valid JWT

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Runtime** | Node.js |
| **Framework** | Express 5 |
| **Database** | PostgreSQL (via `pg`) |
| **Auth** | JWT + bcrypt |
| **Dev Server** | nodemon |

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- PostgreSQL running locally (or any hosted PostgreSQL)

### Install
```bash
git clone https://github.com/Arav1904/driveproof-backend.git
cd driveproof-backend
npm install
```

### Environment Variables
Create a `.env` file:
```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=driveproof
DB_PASSWORD=your_postgres_password
DB_PORT=5432
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

### Database Setup
Run this SQL in your PostgreSQL client (pgAdmin or psql):
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  start_lat FLOAT,
  start_lng FLOAT,
  end_lat FLOAT,
  end_lng FLOAT,
  total_distance FLOAT DEFAULT 0,
  avg_speed FLOAT DEFAULT 0,
  max_speed FLOAT DEFAULT 0,
  overspeed_count INTEGER DEFAULT 0,
  driving_score INTEGER DEFAULT 100,
  duration_minutes INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE trip_points (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID REFERENCES trips(id) ON DELETE CASCADE,
  latitude FLOAT NOT NULL,
  longitude FLOAT NOT NULL,
  speed FLOAT NOT NULL,
  recorded_at TIMESTAMP DEFAULT NOW()
);
```

### Run
```bash
npm start    # nodemon server.js — auto-restarts on file changes
```
Server runs on `http://localhost:5000`

---

## 📡 API Reference

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | ❌ | Register new user |
| `POST` | `/api/auth/login` | ❌ | Login, get JWT token |
| `GET` | `/api/protected` | ✅ | Test protected route |

#### Register
```json
POST /api/auth/register
{ "name": "Arav Ghiya", "email": "arav@example.com", "password": "secret123" }
```

#### Login
```json
POST /api/auth/login
{ "email": "arav@example.com", "password": "secret123" }

Response: { "token": "eyJhbGci..." }
```

> Use the token in all subsequent requests: `Authorization: Bearer <token>`

---

### Trips

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/trips/start` | ✅ | Start a new trip |
| `POST` | `/api/trips/:tripId/point` | ✅ | Add GPS point + update analytics |
| `POST` | `/api/trips/:tripId/end` | ✅ | End trip + compute driving score |
| `GET` | `/api/trips` | ✅ | Get all trips for the user |

#### Start Trip
```json
POST /api/trips/start
{ "latitude": 20.7002, "longitude": 77.0082 }

Response: { "id": "uuid", "start_time": "...", "start_lat": 20.7, ... }
```

#### Add GPS Point
```json
POST /api/trips/:tripId/point
{ "latitude": 20.7012, "longitude": 77.0090, "speed": 45.5 }

Response: { "message": "Point added & trip analytics updated", "max_speed": 45.5, "avg_speed": 42.1, "overspeed_count": 0 }
```

#### End Trip
```json
POST /api/trips/:tripId/end
{ "latitude": 20.7100, "longitude": 77.0200 }

Response: { "message": "Trip ended successfully", "trip": { "driving_score": 80, "duration_minutes": 25, ... } }
```

---

## 🏆 Driving Score Logic

| Event | Points |
|---|---|
| Base score | 100 |
| Each overspeed event (>80 km/h) | −10 |
| Minimum score | 0 |

**Example:** 3 overspeed events → Score = 100 − 30 = **70**

---

## 📁 Project Structure

```
driveproof-backend/
├── config/
│   └── db.js               # PostgreSQL pool
├── controllers/
│   ├── authController.js   # Register, login logic
│   └── tripController.js   # Trip CRUD + analytics
├── middleware/
│   └── authMiddleware.js   # JWT verification
├── routes/
│   ├── auth.js             # /api/auth/*
│   └── trip.js             # /api/trips/*
├── .env                    # Environment variables (gitignored)
├── server.js               # Express app entry point
└── package.json
```

---

## 👨‍💻 Developer

**Arav Ghiya**

<div align="center">
<sub>GPS trip tracking backend — built with Node.js, Express, and PostgreSQL</sub>
</div>