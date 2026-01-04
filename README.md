Online Exam & Quiz Portal
A comprehensive full-stack web application designed to manage and conduct online examinations. The system features a secure, role-based architecture with distinct portals for Administrators (to manage exams, questions, and users) and Students (to take exams and track performance).

🚀 Project Overview
Project Name: Exam Management System (Frontend & Backend)

Version: 1.0.0

Primary Goal: To provide a seamless, paperless examination experience with real-time result calculation and detailed analytics.

✨ Key Features
👨‍💼 Admin Portal
Dashboard: View real-time statistics (Active Students, Ongoing Exams), performance graphs, and AI-driven insights.

Exam Management: Create, edit, and delete exams with detailed settings (Duration, Total Marks, Passing Marks, Negative Marking).

Question Bank: Add and manage questions for specific exams.

Analytics: View score distributions, pass percentages, and leaderboards for completed exams.

Student Management: View and manage registered students.

👨‍🎓 Student Portal
Dashboard: Access available exams and view personal progress.

Take Exam: Secure interface for taking exams with a countdown timer.

Instant Results: Automatic score calculation immediately after submission, including handling of negative marking.

Performance Tracking: View past results and performance history over time.

Profile Management: Update user details and view profile information.

🔐 Security & Core
Authentication: Secure Login and Registration using JSON Web Tokens (JWT).

Role-Based Access Control (RBAC): Protected routes ensuring students cannot access admin features.

Data Validation: Checks for existing users and validates exam submissions.

🛠️ Tech Stack
Frontend
Framework: React.js (v18)

Routing: React Router DOM (v6)

HTTP Client: Axios

Visualization: Chart.js & React-Chartjs-2 (for analytics dashboards)

Utilities: React Countdown (for exam timers)

Backend
Environment: Node.js

Framework: Express.js

Database: MongoDB with Mongoose ODM

Authentication: JWT (JsonWebToken)

CORS: Enabled for cross-origin requests

📂 Project Structure
Plaintext

/
├── server.js               # Main backend entry point
├── database.js             # Database connection logic
├── package.json            # Frontend dependencies and scripts
├── src/
│   ├── App.js              # Main React Application component & Routing
│   ├── components/
│   │   ├── Admin/          # Admin-specific components (Dashboard, CreateExam, etc.)
│   │   ├── Student/        # Student-specific components (TakeExam, Results, etc.)
│   │   └── Common/         # Shared components (Login, Register, Profile)
├── routes/                 # API Routes (auth, exams, questions, results)
└── controllers/            # Business logic (authController, examController)
⚙️ Installation & Setup
Prerequisites: Ensure you have Node.js and MongoDB installed.

Environment Variables: Create a .env file in the root directory with the following keys:

Code snippet

PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
Install Dependencies:

For Backend:

Bash

npm install express mongoose cors dotenv jsonwebtoken
For Frontend (if inside a client folder):

Bash

npm install
(Based on the package.json provided, the standard dependencies are react, axios, chart.js, etc.)

Run the Application:

Start Backend:

Bash

node server.js
Start Frontend:

Bash

npm start
🔌 API Endpoints
The backend exposes the following RESTful API endpoints:

Auth: /api/auth (Register, Login)

Exams: /api/exams (CRUD operations for exams)

Questions: /api/questions (Manage exam questions)

Results: /api/results (Submit exams, fetch results)

Users: /api/users (User profile management)

Admin: /api/admin (Admin-specific data and stats)
