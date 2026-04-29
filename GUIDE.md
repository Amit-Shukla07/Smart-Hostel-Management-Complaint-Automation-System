# 📘 Smart Hostel Management — Complete Viva Guide

This guide explains **every part** of the project in simple terms so you can confidently explain it in a viva.

---

## 📁 1. FOLDER STRUCTURE EXPLAINED

```
full_stack/
├── backend/                  ← Server-side (Node.js)
│   ├── config/db.js          ← Connects to MongoDB database
│   ├── middleware/
│   │   ├── authMiddleware.js ← Checks if user is logged in (JWT)
│   │   └── roleMiddleware.js ← Checks if user has correct role
│   ├── models/               ← Database schemas (like tables)
│   │   ├── User.js           ← User data structure
│   │   ├── Room.js           ← Room data structure
│   │   ├── Complaint.js      ← Complaint data structure
│   │   └── MaintenanceAssignment.js ← Task assignment structure
│   ├── controllers/          ← Business logic (what happens)
│   ├── routes/               ← URL endpoints (where to go)
│   ├── seeds/seed.js         ← Fills database with demo data
│   └── server.js             ← Starts the server
│
├── frontend/                 ← Client-side (React)
│   ├── src/
│   │   ├── components/       ← Reusable UI pieces
│   │   ├── context/          ← Global state (like who is logged in)
│   │   ├── pages/            ← Full page views
│   │   ├── services/api.js   ← Talks to backend via HTTP
│   │   ├── App.jsx           ← Main app with routing
│   │   └── index.css         ← All styles
│   └── vite.config.js        ← Build tool configuration
```

---

## 🧠 2. WHY THIS TECH STACK?

| Technology | Why We Use It |
|-----------|---------------|
| **React.js** | Build dynamic, interactive UIs with reusable components |
| **TailwindCSS** | Rapidly style components using utility classes |
| **Node.js** | Run JavaScript on the server (same language front & back) |
| **Express.js** | Simplifies creating APIs and handling HTTP requests |
| **MongoDB** | Flexible NoSQL database, stores data as JSON-like documents |
| **Mongoose** | Provides schemas and validation for MongoDB |
| **JWT** | Stateless authentication — no sessions needed |
| **Bcrypt** | Securely hash passwords so they can't be read |

---

## 🔐 3. AUTHENTICATION FLOW (Step-by-Step)

### Registration Flow:
```
User fills form → Frontend sends POST /api/auth/register
→ Backend receives data → Bcrypt hashes password
→ Mongoose saves user to MongoDB → JWT token generated
→ Token sent back to frontend → Stored in localStorage
→ User redirected to dashboard
```

### Login Flow:
```
User enters email/password → Frontend sends POST /api/auth/login
→ Backend finds user by email → Bcrypt compares passwords
→ If match: JWT token generated → Sent to frontend
→ Stored in localStorage → User redirected to dashboard
```

### How JWT Works:
1. **Login**: Server creates a JWT containing the user's ID
2. **Every Request**: Frontend sends JWT in the `Authorization: Bearer <token>` header
3. **Verification**: Server decodes JWT to identify the user
4. **Expiry**: Token expires after 7 days (configurable)

### How Bcrypt Works:
1. **Registration**: Password "admin123" → Bcrypt adds salt → Becomes "$2a$10$xyzabc..." (hashed)
2. **Login**: User enters "admin123" → Bcrypt compares with stored hash → Match = success

---

## 📊 4. DATABASE DESIGN EXPLAINED

### Users Collection
```javascript
{
  name: "Rahul Verma",        // Student's name
  email: "rahul@hostel.com",  // Unique login email
  password: "$2a$10$...",     // Bcrypt hashed password
  role: "student",            // student/warden/maintenance/admin
  roomNumber: "A-101",        // Only for students
  contact: "9876543210"       // Phone number
}
```
**Why single User model?** Instead of separate Student, Warden, Staff models, we use ONE model with a `role` field. This makes authentication simpler — one login system for everyone.

### Complaints Collection
```javascript
{
  student: ObjectId("..."),   // Reference to User who filed
  roomNumber: "A-101",        // Room where issue is
  category: "electricity",    // Type of problem
  description: "Light flickering", // Detailed description
  status: "open",             // open → in_progress → resolved
  priority: "high",           // low/medium/high
  assignedTo: ObjectId("...") // Reference to maintenance staff
}
```
**Why ObjectId references?** Instead of duplicating user data, we store just the ID and use `.populate()` to fetch full details when needed. This is like a **foreign key** in SQL.

### Rooms Collection
```javascript
{
  roomNumber: "A-101",
  block: "A",
  floor: 1,
  capacity: 2,
  occupants: [ObjectId("...")], // Array of user references
  status: "occupied"            // available/occupied/maintenance
}
```

### MaintenanceAssignment Collection
```javascript
{
  complaint: ObjectId("..."),  // Which complaint
  staff: ObjectId("..."),      // Which staff member
  assignedBy: ObjectId("..."), // Who assigned (warden/admin)
  status: "assigned",          // assigned → in_progress → completed
  notes: "Fix the tap washer"  // Instructions
}
```

---

## 🔄 5. DATA FLOW EXPLAINED

### Student Submits Complaint:
```
1. Student fills complaint form in React
2. React calls createComplaint() → sends POST /api/complaints
3. Axios adds JWT token to request header automatically
4. Express receives request → authMiddleware verifies JWT
5. roleMiddleware checks: is user a "student"? → Yes, proceed
6. Controller creates Complaint document in MongoDB
7. Response sent back → React shows success toast
8. Student dashboard refreshes complaint list
```

### Warden Assigns Complaint:
```
1. Warden sees all complaints on Admin Dashboard
2. Selects a staff member from dropdown → clicks assign
3. Frontend sends POST /api/assignments with complaintId + staffId
4. Backend creates MaintenanceAssignment document
5. Updates Complaint status from "open" to "in_progress"
6. Updates Complaint.assignedTo with staff's user ID
7. Dashboard refreshes to show updated status
```

### Staff Resolves Complaint:
```
1. Staff sees assigned tasks on Maintenance Dashboard
2. Clicks "Mark Complete" → sends PUT /api/assignments/:id
3. Backend updates assignment status to "completed"
4. Also updates Complaint status to "resolved"
5. Sets resolvedAt timestamp
6. Dashboard refreshes to show completed task
```

---

## 🛡️ 6. MIDDLEWARE EXPLAINED

### authMiddleware.js (JWT Verification):
```
Request comes in → Check Authorization header
→ Extract token after "Bearer " → jwt.verify() with secret key
→ If valid: decode user ID → Find user in database
→ Attach user to req.user → Call next() to proceed
→ If invalid: Return 401 Unauthorized
```

### roleMiddleware.js (Role Check):
```
After auth middleware runs → User is in req.user
→ authorize('admin', 'warden') checks req.user.role
→ If role is in allowed list → Call next()
→ If not → Return 403 Forbidden
```

---

## ⚛️ 7. REACT CONCEPTS USED

### Context API (AuthContext):
- **What**: Global state management for auth data
- **Why**: So every component can access the logged-in user without prop drilling
- **How**: `useAuth()` hook returns `{ user, token, login, logout }`

### React Router:
- **What**: Client-side routing (no page reloads)
- **Why**: Makes it feel like a native app
- **How**: `<Route path="/student" element={<StudentDashboard />} />`

### Protected Routes:
- **What**: Components that check auth before rendering
- **Why**: Prevent unauthorized access to dashboards
- **How**: Wraps page components, redirects to /login if not authenticated

### Axios Interceptors:
- **What**: Functions that run on every HTTP request/response
- **Why**: Automatically attach JWT token and handle 401 errors globally
- **How**: Set up once in api.js, works everywhere

---

## 🔌 8. API ENDPOINTS REFERENCE

### Auth APIs (Public)
| Method | Endpoint | What It Does |
|--------|----------|-------------|
| POST | /api/auth/register | Create new account |
| POST | /api/auth/login | Login and get JWT token |
| GET | /api/auth/me | Get current user's profile |

### Complaint APIs (Protected)
| Method | Endpoint | Who Can Access |
|--------|----------|---------------|
| POST | /api/complaints | Student |
| GET | /api/complaints | All (filtered by role) |
| GET | /api/complaints/stats | Admin, Warden |
| PUT | /api/complaints/:id | Admin, Warden, Staff |

### Assignment APIs (Protected)
| Method | Endpoint | Who Can Access |
|--------|----------|---------------|
| POST | /api/assignments | Admin, Warden |
| GET | /api/assignments/my | Maintenance Staff |
| PUT | /api/assignments/:id | Maintenance Staff |

---

## ❓ 9. COMMON VIVA QUESTIONS & ANSWERS

### Q1: What is MERN stack?
**A:** MERN = MongoDB + Express.js + React.js + Node.js. It's a full-stack JavaScript framework where MongoDB is the database, Express handles the server, React builds the frontend, and Node.js runs JavaScript on the server.

### Q2: Why MongoDB instead of MySQL?
**A:** MongoDB is a NoSQL database that stores data as JSON-like documents. It's flexible (no fixed schema), scales easily, and works naturally with JavaScript/Node.js. For a hostel system where complaint structures might vary, this flexibility helps.

### Q3: What is JWT and why use it?
**A:** JWT (JSON Web Token) is a secure way to handle authentication. After login, the server creates a token containing the user's ID. The client sends this token with every request. The server verifies it without needing to store sessions. It's stateless and scalable.

### Q4: How does bcrypt protect passwords?
**A:** Bcrypt hashes passwords with a salt (random string). Even if the database is leaked, attackers can't reverse the hash to get the original password. Each password gets a unique salt, so same passwords produce different hashes.

### Q5: What is middleware in Express?
**A:** Middleware are functions that run between receiving a request and sending a response. They can verify tokens (authMiddleware), check roles (roleMiddleware), parse JSON bodies, or handle errors. They use `next()` to pass control to the next function.

### Q6: What is Mongoose populate()?
**A:** `populate()` replaces an ObjectId reference with the actual document from another collection. Example: A complaint stores `student: ObjectId("abc")`. After `populate('student')`, it becomes `student: { name: "Rahul", email: "..." }`. It's like a JOIN in SQL.

### Q7: What is React Context API?
**A:** Context provides a way to share data (like auth state) across all components without passing props manually at every level. We create a Provider that wraps the app, and any child component can access the data using `useContext()` or a custom hook like `useAuth()`.

### Q8: What is role-based access control (RBAC)?
**A:** RBAC restricts system access based on the user's role. In our system:
- **Students** can only create and view their own complaints
- **Wardens/Admins** can view all complaints and assign them to staff
- **Maintenance Staff** can view assigned tasks and mark them resolved

### Q9: How does the frontend communicate with the backend?
**A:** The frontend uses **Axios** (HTTP client) to send requests to backend API endpoints. Example: `axios.post('/api/auth/login', {email, password})`. The backend processes the request and sends a JSON response. Vite's proxy (`/api → localhost:5000`) handles routing during development.

### Q10: What is Vite?
**A:** Vite is a modern build tool for frontend development. It provides instant hot-reload (changes appear immediately), fast builds, and easy plugin support. We use it with the React and TailwindCSS plugins.

### Q11: What are React hooks used in this project?
**A:**
- `useState` — manage component state (forms, loading, data)
- `useEffect` — run code on component mount (fetch data from API)
- `useContext` — access global auth state
- `useNavigate` — programmatic navigation after login/logout

### Q12: How is the complaint status flow?
**A:** Open → In Progress → Resolved
1. Student submits → status = "open"
2. Warden assigns to staff → status = "in_progress"
3. Staff completes work → status = "resolved"

### Q13: What is CORS and why is it needed?
**A:** CORS (Cross-Origin Resource Sharing) allows the frontend (port 3000) to make requests to the backend (port 5000). Without CORS enabled, the browser would block these requests for security. We use the `cors` package in Express.

### Q14: What is the difference between authentication and authorization?
**A:**
- **Authentication** = "Who are you?" (login with email/password, get JWT)
- **Authorization** = "What can you do?" (checking roles — admin vs student)

### Q15: What is a REST API?
**A:** REST (Representational State Transfer) is a design pattern for APIs:
- **GET** = Read data
- **POST** = Create data
- **PUT** = Update data
- **DELETE** = Remove data
Each endpoint represents a resource (e.g., `/api/complaints`).

### Q16: How do you handle errors in this project?
**A:** 
- Backend: try-catch blocks in controllers, returning proper HTTP status codes (400, 401, 403, 404, 500)
- Frontend: catch blocks in API calls, showing toast notifications for errors
- Global: Axios interceptor catches 401 errors and redirects to login

### Q17: What is the purpose of the seed.js file?
**A:** It creates demo data in the database (users, rooms, complaints) so we can test the application immediately without manually registering accounts. Run it with `npm run seed`.

### Q18: What is Mongoose Schema validation?
**A:** Schemas define the structure and rules for documents:
- `required: true` — field must exist
- `unique: true` — no duplicates allowed
- `enum: ['a', 'b']` — value must be one of the listed options
- `minlength: 6` — minimum string length
MongoDB itself is schema-less, but Mongoose adds this structure.

### Q19: What is the difference between localStorage and sessionStorage?
**A:** Both store data in the browser:
- **localStorage** — persists until explicitly deleted (survives browser close)
- **sessionStorage** — cleared when the tab/browser closes
We use localStorage for JWT tokens so users stay logged in between sessions.

### Q20: What is TailwindCSS?
**A:** TailwindCSS is a utility-first CSS framework. Instead of writing custom CSS classes, you apply pre-built utility classes directly in HTML/JSX. Example: `className="bg-blue-500 text-white p-4 rounded-lg"` gives blue background, white text, padding, and rounded corners.

---

## 🏗️ 10. HOW TO RUN THE PROJECT

### Step 1: Start MongoDB
Make sure MongoDB is running on your computer (default port 27017).

### Step 2: Backend
```bash
cd backend
npm install          # Install dependencies
npm run seed         # Create demo data
npm run dev          # Start server on port 5000
```

### Step 3: Frontend (New Terminal)
```bash
cd frontend
npm install          # Install dependencies
npm run dev          # Start on port 3000
```

### Step 4: Open Browser
Go to http://localhost:3000 and login with any demo credential from the README.

---

## 📝 11. KEY CODE SNIPPETS TO REMEMBER

### Creating a Mongoose Model:
```javascript
const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'] }
}, { timestamps: true });
module.exports = mongoose.model('User', schema);
```

### JWT Token Generation:
```javascript
const jwt = require('jsonwebtoken');
const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
```

### Password Hashing:
```javascript
const bcrypt = require('bcryptjs');
const salt = await bcrypt.genSalt(10);
const hashed = await bcrypt.hash('admin123', salt);
const match = await bcrypt.compare('admin123', hashed); // true
```

### Protected Route (React):
```jsx
<Route path="/student" element={
  <ProtectedRoute roles={['student']}>
    <StudentDashboard />
  </ProtectedRoute>
} />
```

---

*This guide covers everything you need for your viva. Good luck! 🎓*
