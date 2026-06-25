# HelpDesk Lite

A lightweight internal support ticketing system with role-based access for employees, support staff, and managers.

## Stack

- **Frontend:** React, Tailwind CSS, Vite
- **Backend:** Node.js, Express, JWT (HTTP-only cookies)
- **Database:** SQLite

## Project Structure

```
helpdesk-lite/
├── backend/          # Express API
├── frontend/         # React app
```

## Prerequisites

- Node.js 18+

## Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
npm run db:setup
npm run dev
```

API runs at `http://localhost:3001`. The SQLite database file is created at `backend/data/helpdesk.db`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`.

## Demo Accounts

All accounts use password: `password123`

| Role     | Email                  |
|----------|------------------------|
| Employee | employee@helpdesk.com  |
| Staff    | staff@helpdesk.com     |
| Manager  | manager@helpdesk.com   |

## Features

- **Employee:** Submit tickets, view own tickets and activity timeline
- **Support Staff:** Full ticket queue, assign tickets, update status, add internal notes
- **Manager:** Dashboard with summary cards, stalled ticket highlighting (3+ days), reassign tickets

## API Endpoints

| Method | Endpoint                      | Access              |
|--------|-------------------------------|---------------------|
| POST   | /api/auth/login               | Public              |
| POST   | /api/auth/logout              | Authenticated       |
| GET    | /api/auth/me                  | Authenticated       |
| POST   | /api/tickets                  | Employee            |
| GET    | /api/tickets?submitter=me     | Employee            |
| GET    | /api/tickets                  | Staff, Manager      |
| GET    | /api/tickets/:id              | Role-based          |
| PATCH  | /api/tickets/:id/status       | Staff, Manager      |
| PATCH  | /api/tickets/:id/assign       | Staff, Manager      |
| POST   | /api/tickets/:id/notes        | Staff, Manager      |
| GET    | /api/tickets/summary          | Manager             |
| GET    | /api/users/staff              | Staff, Manager      |

## Environment Variables

See `backend/.env.example`:

- `DATABASE_PATH` — Path to SQLite database file (default: `./data/helpdesk.db`)
- `JWT_SECRET` — Secret for signing tokens
- `FRONTEND_URL` — CORS origin (default: http://localhost:5173)
- `PORT` — API port (default: 3001)
