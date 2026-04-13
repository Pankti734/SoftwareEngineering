# TripNexus (Demo)

This is a simple full‑stack web application built from your SRS modules:

- **User Registration & Authentication**
  - Email/mobile registration (unique)
  - **OTP verification** (valid for 5 minutes)
  - Password complexity rules
  - JWT session (expires after **10 minutes**)
  - Account lock after **5** failed login attempts
  - Forgot/reset password via OTP
- **Booking Creation**
  - Search (mock results for demo)
  - Passenger details + total cost before confirmation
  - Unique **booking reference ID**
  - Booking stored in **MongoDB**

## Tech

- **Backend**: FastAPI (Python) + MongoDB (Motor)
- **Frontend**: React (Vite) + Material UI
- **Database**: MongoDB

## Run locally (Windows)

### 1) Start MongoDB

Option A (Docker):

```powershell
cd "d:\Mtech2ndsem\software engineering\Implementation\tripnexus"
docker compose up -d
```

Option B (Local MongoDB): run MongoDB on `mongodb://localhost:27017`.

### 2) Start backend (FastAPI)

```powershell
cd "d:\Mtech2ndsem\software engineering\Implementation\tripnexus\backend"
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Backend health check: `http://localhost:8000/health`

### 3) Start frontend (React)

```powershell
cd "d:\Mtech2ndsem\software engineering\Implementation\tripnexus\frontend"
npm install
npm run dev
```

Open: `http://localhost:5173`

## Demo flow

1. Register → the backend returns a **dev OTP** in responses when `ENVIRONMENT=dev`.
2. Verify OTP → Login
3. Search → Book → view **My Bookings**

