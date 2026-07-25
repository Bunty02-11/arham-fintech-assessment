# Arham Fintech Technical Assessment

A full-stack application that simulates integration with an external BSE (Bombay Stock Exchange) system.

The project consists of:

- **Part A:** Mock BSE API
- **Part B:** Internal Portal (Backend + Frontend)

The Internal Portal synchronizes data from the Mock BSE API, stores it locally in MongoDB, and exposes APIs that are consumed by the React frontend.

---

# Project Structure

```
arham-fintech-assessment
│
├── mock-bse-api/
│
├── internal-portal/
│
├── frontend/
│
└── README.md
```

---

# Architecture

```
                     +----------------------+
                     |     Mock BSE API     |
                     | (Async Export Jobs)  |
                     +----------+-----------+
                                |
                          HTTP (Axios)
                                |
                     +----------v-----------+
                     | Internal Portal      |
                     | Sync Worker          |
                     +----------+-----------+
                                |
                          MongoDB Atlas
                                |
                     +----------v-----------+
                     | Express REST APIs    |
                     +----------+-----------+
                                |
                           Axios Requests
                                |
                     +----------v-----------+
                     | React Frontend       |
                     +----------------------+
```

---

# Features

## Mock BSE API

- Mock Employees API
- Mock Client Export API
- Mock Trade Export API
- Asynchronous Export Jobs
- Configurable Export Delay
- Random Export Failure Simulation (20%)
- Job Progress Tracking
- MongoDB Storage

---

## Internal Portal

- Scheduled Data Synchronization
- Polling Mechanism for Export Jobs
- Stores Data Locally in MongoDB
- REST APIs for Frontend
- Retry-safe Synchronization
- Background Sync using node-cron

---

## Frontend

- Dashboard
- Clients
- Employees
- Trades
- My Clients
- Incentives
- Pagination
- Loading States
- Error Handling

---

# Tech Stack

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- Axios
- node-cron

## Frontend

- React
- Vite
- Axios
- CSS

## Database

- MongoDB Atlas

## Deployment

- Railway (Backend)
- Vercel (Frontend)

---

# APIs

## Mock BSE API

| Method | Endpoint |
|---------|----------|
| GET | /api/employees |
| GET | /api/mappings |
| POST | /api/clients/export |
| GET | /api/clients/export/:jobId |
| POST | /api/trades/export |
| GET | /api/trades/export/:jobId |

---

## Internal Portal APIs

| Method | Endpoint |
|---------|----------|
| GET | /api/clients?page=1&limit=10 |
| GET | /api/employees |
| GET | /api/trades?page=1&limit=20 |
| GET | /api/mappings/:employeeId |
| GET | /api/incentives |

---

# Environment Variables

## Mock BSE API

```
PORT=8081

MONGODB_URI=<MongoDB Atlas URI>

EXPORT_DELAY_MS=5000
```

---

## Internal Portal

```
PORT=8082

MONGODB_URI=<MongoDB Atlas URI>

MOCK_BSE_BASE_URL=<Mock BSE Railway URL>
```

---

## Frontend

```
VITE_API_BASE_URL=<Internal Portal Railway URL>/api
```

---

# Local Setup

## Clone Repository

```bash
git clone https://github.com/<your-username>/arham-fintech-assessment.git

cd arham-fintech-assessment
```

---

## Start Mock BSE API

```bash
cd mock-bse-api

npm install

npm start
```

---

## Start Internal Portal

```bash
cd internal-portal

npm install

npm start
```

---

## Start Frontend

```bash
cd frontend

npm install

npm run dev
```

---

# Synchronization Flow

1. Fetch Employees
2. Fetch Employee-Client Mapping
3. Request Client Export
4. Poll Export Status
5. Download Clients
6. Store Clients
7. Request Trade Export
8. Poll Export Status
9. Download Trades
10. Store Trades
11. Frontend reads data from Internal Portal APIs

---

# Configurable Export Delay

The Mock BSE API supports configurable export delays using:

```
EXPORT_DELAY_MS
```

For development:

```
EXPORT_DELAY_MS=5000
```

For production simulation (10-minute export):

```
EXPORT_DELAY_MS=600000
```

No code changes are required—only the environment variable needs to be updated.

---

# Deployment

## Mock BSE API

Railway

```
<Add Railway URL here>
```

---

## Internal Portal

Railway

```
<Add Railway URL here>
```

---

## Frontend

Vercel

```
<Add Vercel URL here>
```

---

# Assumptions

- The Mock BSE API simulates an external BSE service.
- Internal Portal is the only service consumed by the frontend.
- Synchronization is performed in the background using node-cron.
- Export jobs are asynchronous and are polled until completion.
- Export delay is configurable through environment variables.

---

# Author

**Rohit Upadhyay**

Full Stack Developer (MERN)

```

---

## A few finishing touches before submission

1. Replace the placeholder deployment URLs with your actual Railway and Vercel URLs.
2. Add a `LICENSE` file if you'd like (MIT is a common choice, though not required).
3. Make sure your `.env` files are **not** committed, but `.env.example` files are.

This README is structured to be easy for a reviewer to scan and covers the architecture, setup, APIs, and deployment details they're likely to look for.
