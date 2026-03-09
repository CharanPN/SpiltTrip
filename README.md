# ✈ SplitTrip — Group Travel Expense Tracker

Split trip expenses fairly among friends. Record who paid, select who's included, and get an auto-calculated settlement plan.

---

## Tech Stack

| Layer    | Tech                          |
|----------|-------------------------------|
| Backend  | Node.js + Express             |
| Database | SQLite (via `better-sqlite3`) |
| Auth     | JWT + bcrypt                  |
| Frontend | React 18 + Vite               |
| Router   | React Router v6               |

---

## Prerequisites

- **Node.js v18+** — https://nodejs.org
- **npm v9+** (comes with Node)

---

## Setup & Run

### 1. Clone / unzip the project

```bash
cd trip-expense-app
```

### 2. Install & start the backend

```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:3001
```

### 3. Install & start the frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

### 4. Open the app

Navigate to **http://localhost:5173**

---

## Environment Variables (optional)

Create `backend/.env` to override defaults:

```env
PORT=3001
JWT_SECRET=your-super-secret-key-here
```

---

## Project Structure

```
trip-expense-app/
├── backend/
│   ├── server.js          # Express app entry
│   ├── database.js        # SQLite setup & schema
│   ├── middleware/
│   │   └── auth.js        # JWT verification
│   └── routes/
│       ├── auth.js        # Register, login, me
│       ├── trips.js       # CRUD + join trips
│       └── expenses.js    # Expenses + settlement algo
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── api.js          # Fetch wrapper
        ├── index.css       # Global design system
        ├── context/
        │   └── AuthContext.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── Landing.jsx
            ├── Login.jsx
            ├── Signup.jsx
            ├── Dashboard.jsx   # Trip list + create/join modals
            ├── TripDetails.jsx # Expenses / Balances / Settlement tabs
            └── AddExpense.jsx  # Expense form with participant picker
```

---

## API Endpoints

### Auth
| Method | Route               | Description        |
|--------|---------------------|--------------------|
| POST   | /api/auth/register  | Create account     |
| POST   | /api/auth/login     | Login              |
| GET    | /api/auth/me        | Current user       |

### Trips
| Method | Route             | Description              |
|--------|-------------------|--------------------------|
| POST   | /api/trips        | Create trip              |
| GET    | /api/trips        | List user's trips        |
| GET    | /api/trips/:id    | Trip details + members   |
| POST   | /api/trips/join   | Join trip by code        |
| DELETE | /api/trips/:id    | Delete trip (admin only) |

### Expenses
| Method | Route                                  | Description             |
|--------|----------------------------------------|-------------------------|
| GET    | /api/trips/:id/expenses                | List expenses           |
| POST   | /api/trips/:id/expenses                | Add expense             |
| DELETE | /api/trips/:id/expenses/:expenseId     | Delete expense          |
| GET    | /api/trips/:id/settlements             | Balances + settlements  |

---

## Settlement Algorithm

The app uses a **greedy debt minimisation** algorithm:

1. Calculate each member's net balance = amount paid − share owed
2. Sort creditors (positive balance) and debtors (negative balance)
3. Iteratively match largest debtor with largest creditor
4. Generate minimum number of transfer instructions

---

## Features

- 🔐 Secure auth (JWT + bcrypt hashed passwords)
- ✈ Create trips with auto-generated 7-char join codes
- 👥 Join trips — no invitation needed, just share the code
- 🧾 Add expenses — choose exactly who's included
- ⚖️ Live balance tracking per member
- ✅ Optimised settlement plan (fewest transactions)
- 🗑 Delete expenses (payer or admin)
- 📋 Copy join code with one click

---

## Future Enhancements (from spec)

- [ ] Expense categories (food, fuel, hotel, tickets)
- [ ] Export settlement as PDF
- [ ] Currency selector per trip
- [ ] Push notifications
- [ ] Chart analytics per member
- [ ] Mobile app (React Native)
