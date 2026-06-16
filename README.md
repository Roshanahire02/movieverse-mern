# 🎬 MovieVerse – Movie Review Platform

A full-stack MERN application for discovering, reviewing, and tracking movies.

## Tech Stack

- **Frontend:** React 18 (Vite), React Router v6, Axios, Context API, Tailwind CSS
- **Backend:** Node.js, Express.js, MVC architecture
- **Database:** MongoDB with Mongoose
- **Auth:** JWT + bcrypt

---

## Project Structure

```
movieverse/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── components/      # Navbar, MovieCard, ReviewCard, RatingStars, ProtectedRoute
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # Home, Login, Register, MovieDetails, Profile, Watchlist, Dashboard, AdminPanel
│   │   ├── services/        # api.js (Axios instance + all API methods)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── server/                  # Express backend
    ├── config/db.js
    ├── controllers/         # authController, movieController, reviewController, userController
    ├── middleware/          # authMiddleware, adminMiddleware
    ├── models/              # User, Movie, Review
    ├── routes/              # authRoutes, movieRoutes, reviewRoutes, userRoutes
    └── server.js
```

---

## Quick Start

### Prerequisites

- Node.js v18+
- MongoDB Atlas account (free tier works)
- npm or yarn

---

### 1. Clone / Set up the project

```bash
# Install server dependencies
cd movieverse/server
npm install

# Install client dependencies
cd ../client
npm install
```

---

### 2. Configure environment variables

**Server** (`server/.env`):
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/movieverse?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

**Client** (`client/.env`):
```env
VITE_API_URL=http://localhost:5000/api
```

---

### 3. MongoDB Atlas Setup

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com) and sign up
2. Create a new **Free Tier** cluster (M0)
3. Under **Database Access** → Add a new database user with a password
4. Under **Network Access** → Add IP `0.0.0.0/0` (allow all) or your specific IP
5. Click **Connect** → **Connect your application** → copy the connection string
6. Replace `<username>` and `<password>` in the `MONGO_URI`

---

### 4. Run the project

**Terminal 1 – Backend:**
```bash
cd movieverse/server
npm run dev
# Server starts on http://localhost:5000
```

**Terminal 2 – Frontend:**
```bash
cd movieverse/client
npm run dev
# App opens on http://localhost:3000
```

---

### 5. Create an Admin User

After registering via the UI, update your user role to `admin` directly in MongoDB:

```javascript
// In MongoDB Atlas → Browse Collections → users
// Find your user document and change:
{ "role": "admin" }
```

Or via MongoDB shell:
```javascript
db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })
```

---

## API Reference

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register user | Public |
| POST | `/api/auth/login` | Login | Public |
| GET | `/api/auth/me` | Get current user | Private |

### Movies
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/movies` | Get all movies (search, filter, paginate) | Public |
| GET | `/api/movies/:id` | Get single movie | Public |
| POST | `/api/movies` | Create movie | Admin |
| PUT | `/api/movies/:id` | Update movie | Admin |
| DELETE | `/api/movies/:id` | Delete movie | Admin |

Query params for GET /api/movies: `search`, `genre`, `sort` (rating/year/title), `page`, `limit`

### Reviews
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/reviews/movie/:movieId` | Get reviews for a movie | Public |
| GET | `/api/reviews` | Get all reviews | Admin |
| POST | `/api/reviews` | Create review | Private |
| PUT | `/api/reviews/:id` | Edit review (owner) | Private |
| DELETE | `/api/reviews/:id` | Delete review (owner/admin) | Private |
| PUT | `/api/reviews/:id/like` | Toggle like | Private |

### Users
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/users/profile` | Get profile + reviews | Private |
| PUT | `/api/users/profile` | Update profile | Private |
| GET | `/api/users/watchlist` | Get watchlist | Private |
| POST | `/api/users/watchlist/:movieId` | Add to watchlist | Private |
| DELETE | `/api/users/watchlist/:movieId` | Remove from watchlist | Private |
| GET | `/api/users/dashboard` | Get dashboard stats | Private |
| GET | `/api/users` | Get all users | Admin |
| DELETE | `/api/users/:id` | Delete user | Admin |

---

## Features

- **Authentication** – JWT-based register/login/logout with bcrypt password hashing and auth persistence
- **Movies** – Browse, search by title/description/director, filter by genre, sort by rating/year/title, paginated grid
- **Movie Details** – Full info page with poster, cast, director, star ratings, and all reviews
- **Reviews** – Star rating (1–5), review text, edit/delete by owner, delete by admin, heart-like system
- **Watchlist** – Personal movie watchlist, add/remove from any movie card or detail page
- **Profile** – View & edit name, bio, avatar URL; see all your reviews
- **Dashboard** – Stats: total reviews, watchlist count, avg. rating given, favorite genres (bar chart), recent activity
- **Admin Panel** – Add/edit/delete movies, view & delete users, moderate all reviews

---

## Deployment

### Backend (Render / Railway / Fly.io)

1. Push `server/` to GitHub
2. Create a new Web Service on Render.com
3. Set environment variables (MONGO_URI, JWT_SECRET, NODE_ENV=production, CLIENT_URL)
4. Build command: `npm install` | Start command: `node server.js`

### Frontend (Vercel / Netlify)

1. Push `client/` to GitHub
2. Import to Vercel
3. Set `VITE_API_URL=https://your-backend.onrender.com/api`
4. Vercel auto-detects Vite; build command `npm run build`, output dir `dist`

---

## Sample Movie Data (seed script)

Paste in MongoDB shell or write a seeder:

```javascript
db.movies.insertMany([
  {
    title: "Inception",
    genre: ["Sci-Fi", "Thriller"],
    releaseYear: 2010,
    director: "Christopher Nolan",
    description: "A thief who steals corporate secrets through dream-sharing technology is given the task of planting an idea into the mind of a C.E.O.",
    poster: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    averageRating: 0,
    totalRatings: 0
  },
  {
    title: "The Shawshank Redemption",
    genre: ["Drama", "Crime"],
    releaseYear: 1994,
    director: "Frank Darabont",
    description: "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
    poster: "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
    averageRating: 0,
    totalRatings: 0
  }
])
```
