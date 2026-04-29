# 🏨 Smart Hostel Management & Complaint Automation System

A full-stack MERN application for managing hostel complaints with role-based access.

## Tech Stack
- **Frontend:** React.js + TailwindCSS v4 + Vite
- **Backend:** Node.js + Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Auth:** JWT + Bcrypt

## Quick Start

### Prerequisites
- Node.js (v18+)
- MongoDB running locally (default port 27017)

### 1. Backend Setup
```bash
cd backend
npm install
```

### 2. Configure Environment
Edit `backend/.env`:
```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/hostel_management
JWT_SECRET=hostel_mgmt_super_secret_key_2026
JWT_EXPIRE=7d
```

### 3. Seed Database (Demo Data)
```bash
cd backend
npm run seed
```

### 4. Start Backend Server
```bash
cd backend
npm run dev
```

### 5. Frontend Setup (New Terminal)
```bash
cd frontend
npm install
npm run dev
```

### 6. Open in Browser
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api/health

## Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hostel.com | admin123 |
| Warden | warden@hostel.com | warden123 |
| Staff | raju@hostel.com | staff123 |
| Student | rahul@hostel.com | student123 |

## Project Structure
```
full_stack/
├── backend/
│   ├── config/db.js          # MongoDB connection
│   ├── middleware/            # JWT + Role auth
│   ├── models/               # Mongoose schemas
│   ├── controllers/          # Business logic
│   ├── routes/               # API endpoints
│   ├── seeds/seed.js         # Demo data
│   └── server.js             # Entry point
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── context/          # Auth state management
│   │   ├── pages/            # Route pages
│   │   ├── services/api.js   # Axios API calls
│   │   ├── App.jsx           # Main app + routing
│   │   └── index.css         # Global styles
│   └── vite.config.js        # Vite + Tailwind config
├── GUIDE.md                  # Detailed viva guide
└── README.md                 # This file
```
