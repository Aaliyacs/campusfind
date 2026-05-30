# EduPlay – Gamified Learning Platform 🎮

A beginner-friendly **Full Stack MERN Application** built for school students.

---

## 📁 Project Structure

```
PROJECT/
├── index.html          ← Frontend (main page)
├── styles.css          ← Frontend styles
├── script.js           ← Frontend logic
├── game-engine.js      ← Game engines (quiz, puzzle, etc.)
└── server/             ← Backend (Node.js + Express + MongoDB)
    ├── server.js           ← Main entry point
    ├── .env                ← Environment variables (SECRET!)
    ├── .env.example        ← Safe template to share
    ├── .gitignore
    ├── package.json
    ├── config/
    │   └── db.js           ← MongoDB connection
    ├── models/
    │   ├── User.js         ← User schema
    │   ├── Quiz.js         ← Question schema
    │   └── Score.js        ← Game session schema
    ├── controllers/
    │   ├── authController.js
    │   ├── quizController.js
    │   ├── scoreController.js
    │   └── userController.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── quizRoutes.js
    │   ├── scoreRoutes.js
    │   └── userRoutes.js
    └── middleware/
        ├── auth.js         ← JWT protect + adminOnly
        └── errorHandler.js ← Global error handler
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (local) OR a free [MongoDB Atlas](https://www.mongodb.com/atlas) account

### 1. Setup the Backend

```bash
# Go into the server folder
cd server

# Install all dependencies
npm install

# Copy the example env file
copy .env.example .env
```

### 2. Configure `.env`

Open `server/.env` and set your values:

```env
MONGO_URI=mongodb://localhost:27017/eduplay   # or your Atlas URI
JWT_SECRET=any_long_random_string_here
JWT_EXPIRES_IN=7d
PORT=5000
NODE_ENV=development
```

### 3. Start the Server

```bash
# Development mode (auto-restarts on file changes)
npm run dev

# OR normal mode
npm start
```

You should see:
```
✅ MongoDB Connected: localhost
🚀 EduPlay Server running on port 5000
📡 API URL: http://localhost:5000/api
```

### 4. Open the Frontend

Just open `index.html` in your browser (or use Live Server extension in VS Code).

---

## 📡 API Reference

### Authentication

| Method | Route | Description | Auth Required |
|--------|-------|-------------|---------------|
| POST | `/api/auth/register` | Create account | ❌ |
| POST | `/api/auth/login` | Login | ❌ |
| GET | `/api/auth/me` | Get my profile | ✅ |
| POST | `/api/auth/logout` | Logout | ✅ |

### Quiz

| Method | Route | Description | Auth Required |
|--------|-------|-------------|---------------|
| GET | `/api/quiz?subject=math&classLevel=5` | Get questions | ✅ Student |
| POST | `/api/quiz` | Add question | ✅ Admin |
| POST | `/api/quiz/seed` | Seed sample data | ✅ Admin |
| DELETE | `/api/quiz/:id` | Delete question | ✅ Admin |

### Scores

| Method | Route | Description | Auth Required |
|--------|-------|-------------|---------------|
| POST | `/api/scores` | Save game score | ✅ Student |
| GET | `/api/scores/me` | My score history | ✅ Student |
| GET | `/api/scores/leaderboard` | Top 10 players | ✅ Student |

### Users

| Method | Route | Description | Auth Required |
|--------|-------|-------------|---------------|
| GET | `/api/users/profile` | My profile | ✅ Student |
| PUT | `/api/users/profile` | Update profile | ✅ Student |
| GET | `/api/users/progress` | My subject progress | ✅ Student |
| GET | `/api/users` | All users | ✅ Admin |

---

## 🧪 Testing with Thunder Client / Postman

### Register a new user:
```json
POST http://localhost:5000/api/auth/register
{
  "username": "testStudent",
  "email": "test@example.com",
  "password": "password123",
  "classLevel": 5
}
```

### Login:
```json
POST http://localhost:5000/api/auth/login
{
  "email": "test@example.com",
  "password": "password123"
}
```
Copy the `token` from the response.

### Get Quiz Questions (add token to Authorization header):
```
GET http://localhost:5000/api/quiz?subject=math&classLevel=5
Authorization: Bearer <your-token-here>
```

### Save a Score:
```json
POST http://localhost:5000/api/scores
Authorization: Bearer <your-token-here>
{
  "subject": "math",
  "classLevel": 5,
  "gameMode": "quiz",
  "score": 80,
  "totalQuestions": 10,
  "correctAnswers": 8,
  "timeTaken": 120
}
```

---

## 🔑 Interview Explanation Points

1. **Why bcrypt?** – Passwords are never stored as plain text. bcrypt hashes them with a salt so even if the database is leaked, passwords are safe.

2. **Why JWT?** – JSON Web Tokens let us authenticate without server-side sessions. The token is stored on the client (localStorage) and sent with every request in the `Authorization: Bearer <token>` header.

3. **Why MVC?** – Model-View-Controller separates concerns: Models (data), Controllers (logic), Routes (paths). Makes code easier to read and maintain.

4. **Why middleware?** – `protect` middleware runs before protected routes to verify the JWT. `adminOnly` runs after protect to check the user's role.

5. **Why Mongoose?** – Mongoose is an ODM (Object Data Modeling) library that provides schema validation, type casting, and easy CRUD operations for MongoDB.

---

## 🛡️ Security Best Practices Used

- ✅ Passwords hashed with bcrypt (12 salt rounds)
- ✅ JWT tokens with expiry
- ✅ Passwords never returned in API responses (`select: false`)
- ✅ CORS configured
- ✅ Environment variables for all secrets
- ✅ Role-based access control (student vs admin)
- ✅ Input validation via Mongoose schema
