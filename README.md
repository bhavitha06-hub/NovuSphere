# NOVUSPHERE — Smart Job Portal & AI Resume Analyzer

**Novusphere** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application designed as a modern, student-friendly job portal. Users can sign up, log in with JWT authentication, browse and search tech jobs, apply for positions with instant status tracking and duplicate prevention, manage their candidate profile, and analyze their resume using an AI keyword-matching engine to get personalized job recommendations.

---

## 🌟 Key Features

1. **User Authentication & Security**:
   - Secure email and password signup & login with validation.
   - Passwords cryptographically hashed using **bcrypt**.
   - Stateless session management with **JSON Web Tokens (JWT)**.
   - Protected routes and persistent authentication with localStorage.

2. **Smart Job Discovery**:
   - Hero search bar supporting multi-term queries (e.g. `React Hyderabad` searches across job roles, company names, skills, and locations simultaneously).
   - One-click popular category filters (e.g. *Frontend Developer*, *Java Developer*, *Full Stack Developer*, etc.).
   - Filter by work style (*All*, *Full-time*, *Remote*).

3. **Job Application Management**:
   - One-click **Apply Now** button with real-time feedback.
   - Automatic applicant count increments in MongoDB.
   - Interactive Bootstrap confirmation modal upon successful application.
   - Intelligent button state switching: transforms to a disabled grey **Already Applied** button to prevent duplicates (enforced at both database and API levels).
   - **Applied Jobs** dashboard inside Profile displaying role, company, location, salary, submission date, and status (*Applied*, *Under Review*, *Shortlisted*).

4. **Candidate Profile**:
   - View personal details, education, technical skills, and experience level.
   - Interactive **Edit Profile** mode to update contact and professional information.

5. **AI Resume Analyzer**:
   - Upload PDF, DOCX, or TXT resume files (or paste resume text directly).
   - Extracts technical skills, education degrees, and experience levels.
   - Compares detected skills against MongoDB job postings.
   - Calculates a percentage match score (e.g. *85% Match*) and sorts recommended positions from highest to lowest.

---

## 🛠️ Technologies Used

### Frontend
- **React.js (v18)**: Component-based UI rendering.
- **Vite**: Ultra-fast build tool and local development server.
- **React Router DOM (v6)**: Client-side routing and page transitions.
- **Bootstrap 5 & Bootstrap Icons**: Responsive cards, badges, modals, and dropdowns.
- **Axios**: HTTP client with request interceptors for automatic JWT injection.

### Backend
- **Node.js**: Asynchronous JavaScript runtime environment.
- **Express.js**: Web application framework for RESTful API architecture.
- **MongoDB**: Document-oriented NoSQL database.
- **Mongoose**: Object Data Modeling (ODM) library for MongoDB.
- **bcryptjs**: Cryptographic password hashing.
- **jsonwebtoken (JWT)**: Secure identity tokens for authenticated requests.
- **Multer**: Multipart file upload handling for resumes.
- **pdf-parse & mammoth**: Parsing text from PDF and Word (.docx) files.
- **mongodb-memory-server**: Zero-configuration embedded MongoDB fallback ensuring out-of-the-box operation on any machine.

---

## 📁 Project Structure

```text
novusphere/
├── package.json               # Root scripts to run both servers
├── README.md                  # Comprehensive documentation
│
├── server/                    # Backend API (Node + Express + MongoDB)
│   ├── server.js              # Server entry point & middleware mounting
│   ├── sampleJobs.json        # 10 initial sample job postings
│   ├── seed.js                # Database seeder script
│   ├── .env                   # Environment variables (PORT, MONGO_URI, JWT_SECRET)
│   ├── .env.example           # Example environment template
│   ├── config/
│   │   └── db.js              # MongoDB connection & auto-seeding logic
│   ├── models/
│   │   ├── User.js            # User schema (name, email, password, skills, etc.)
│   │   ├── Job.js             # Job schema (role, company, salary, skills, etc.)
│   │   └── Application.js     # Application schema (userId, jobId, status)
│   ├── controllers/
│   │   ├── authController.js  # Signup and Login logic
│   │   ├── jobController.js   # Job search, list, and details logic
│   │   ├── applicationController.js # Apply for job and my-applications
│   │   ├── userController.js  # Profile view & update logic
│   │   └── resumeController.js# Resume text extraction & AI matching engine
│   ├── routes/
│   │   ├── authRoutes.js      # /api/auth endpoints
│   │   ├── jobRoutes.js       # /api/jobs endpoints
│   │   ├── applicationRoutes.js # /api/applications endpoints
│   │   ├── userRoutes.js      # /api/users endpoints
│   │   └── resumeRoutes.js    # /api/resume endpoints
│   ├── middleware/
│   │   └── authMiddleware.js  # JWT verification middleware
│   └── uploads/               # Uploaded resume files directory
│
└── client/                    # Frontend SPA (React + Vite + Bootstrap)
    ├── index.html             # HTML entry point with Bootstrap CDN & fonts
    ├── vite.config.js         # Vite configuration with proxy to :5000
    ├── src/
    │   ├── main.jsx           # React DOM root with BrowserRouter & AuthProvider
    │   ├── App.jsx            # App routes & global layout (Navbar, Footer)
    │   ├── index.css          # Modern typography, buttons, and custom styles
    │   ├── services/
    │   │   └── api.js         # Axios API service methods with JWT interceptor
    │   ├── context/
    │   │   └── AuthContext.jsx# React Context for user login state
    │   ├── components/
    │   │   ├── Navbar.jsx     # Navigation bar with conditional auth states
    │   │   ├── JobCard.jsx    # Job card with Apply Now modal & button states
    │   │   ├── SearchBar.jsx  # Multi-keyword and location search bar
    │   │   └── ProfileDropdown.jsx # User avatar dropdown menu
    │   └── pages/
    │       ├── Home.jsx       # Hero section, popular categories, featured jobs
    │       ├── BrowseJobs.jsx # Full job catalog with filters & search
    │       ├── JobDetails.jsx # Detailed job specifications & apply action
    │       ├── Login.jsx      # Login page with input validation
    │       ├── Signup.jsx     # Signup page with password matching
    │       ├── Profile.jsx    # Candidate profile with edit capabilities
    │       ├── AppliedJobs.jsx# User's applied jobs status tracker
    │       └── ResumeAnalyzer.jsx # AI resume uploader & recommendation grid
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18 or newer installed on your machine.
- **npm**: Comes with Node.js.

### 1. Clone or Open the Project
Open a terminal in the project root directory:
```bash
cd "c:\Users\admin\Documents\MERN project"
```

### 2. Configure Environment Variables
Inside `server/.env`, verify or customize your settings:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/novusphere
JWT_SECRET=novusphere_super_secret_jwt_key_2026
CLIENT_URL=http://localhost:5173
```
*(Note: If a local MongoDB daemon is not running on port 27017, the application automatically launches an embedded in-memory MongoDB so it runs seamlessly out of the box!)*

### 3. Start the Backend Server
Open a terminal and run:
```bash
cd server
npm start
```
*The server will start at `http://localhost:5000` and automatically seed 10 sample jobs if the database is empty.*

### 4. Start the Frontend Client
In a separate terminal, run:
```bash
cd client
npm run dev
```
*The React frontend will be accessible at `http://localhost:5173`.*

---

## 📡 REST API Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Public | Register new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user & get JWT token |
| `GET` | `/api/jobs` | Public | List jobs with `?search=` and `?category=` |
| `GET` | `/api/jobs/:id` | Public | Retrieve single job specifications |
| `POST` | `/api/jobs` | Public | Create a new job listing |
| `POST` | `/api/applications/:jobId` | Private | Apply for a position (requires Bearer token) |
| `GET` | `/api/applications/my-applications` | Private | View jobs applied by the current user |
| `GET` | `/api/applications/check/:jobId` | Private | Check if user already applied to job |
| `GET` | `/api/users/profile` | Private | View candidate profile |
| `PUT` | `/api/users/profile` | Private | Update name, phone, education, skills |
| `POST` | `/api/resume/upload` | Private | Upload resume file (.pdf, .docx, .txt) |
| `POST` | `/api/resume/analyze` | Public / Private | Extract skills and get recommended jobs |

---

## 🎓 Beginner MERN Concept Guide

If you are new to MERN stack development, here is what each technology does in this project:

1. **Node.js**:
   The runtime engine that allows us to execute JavaScript on the server (outside a web browser).

2. **Express.js**:
   A lightweight web framework on top of Node.js that organizes our server into **Routes** (URL endpoints) and **Controllers** (logic functions).

3. **MongoDB**:
   A NoSQL database that stores data as JSON-like documents (instead of tables with rows and columns).

4. **Mongoose**:
   The bridge between Node.js and MongoDB. It defines **Schemas** (rules for what fields each document must have) and provides query helper methods like `User.findOne()`, `Job.find()`, and `Application.create()`.

5. **REST API**:
   The communication standard between React and Express using HTTP methods:
   - `GET` to read data.
   - `POST` to send new data.
   - `PUT` to update existing data.

6. **JWT (JSON Web Token)**:
   A digitally signed string sent to the client upon login. The client includes it in the `Authorization: Bearer <token>` header on subsequent requests so the server knows who they are without storing session state in memory.

7. **Middleware**:
   Functions that run before your controller logic. For example, `authMiddleware.js` checks the JWT token on protected routes and attaches `req.user`.

8. **AI Resume Matching**:
   Our parser scans the resume text for technical skills (e.g. *React*, *Node.js*, *Python*, *SQL*). It then calculates:
   $$\text{Match Percentage} = \left(\frac{\text{Skills in Resume that match Job}}{\text{Total Required Skills for Job}}\right) \times 100$$
   and ranks the jobs with the highest compatibility at the top!
