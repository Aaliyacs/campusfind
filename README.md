# CampusFind — College Discovery & Decision-Making Platform MVP 🎓

CampusFind is a modern, student-friendly, and responsive full stack web application designed to help students discover, compare, and save colleges. It provides a portfolio-grade experience using Next.js (App Router), TypeScript, Tailwind CSS, Prisma ORM, and NextAuth.js.

---

## 📁 Folder Structure

The project has been structured cleanly according to professional standards:
```
PROJECT/
├── app/                  # Next.js Pages (App Router) & Backend API routes
│   ├── api/              # Rest APIs (colleges, auth, reviews, save-college)
│   ├── colleges/         # Searchable college catalog & detail pages
│   ├── compare/          # Side-by-side comparison page
│   ├── dashboard/        # Protected student dashboard
│   ├── login/            # Authentication login screen
│   ├── signup/           # Authentication registration screen
│   ├── globals.css       # Custom styles & keyframe animations
│   ├── layout.tsx        # App wrapper (Nav, Footer, Providers)
│   └── page.tsx          # Interactive Homepage
├── components/           # Reusable UI components
│   ├── Navbar.tsx        # Sticky navigation bar
│   ├── Footer.tsx        # Footer layout
│   ├── CollegeCard.tsx   # College card with save/compare actions
│   ├── CollegeSkeleton.tsx # Pulse-animated skeleton loaders
│   ├── CollegesGrid.tsx  # Dynamic list management grid
│   ├── HeroSearch.tsx    # Landing search input
│   ├── PredictorTool.tsx # Admission Likelihood Estimator
│   ├── ThemeProvider.tsx # Dark/Light mode theme engine
│   └── Toast.tsx         # Notification toast system
├── lib/                  # Library integrations
│   ├── prisma.ts         # Singleton database connection
│   └── auth.ts           # NextAuth configurations (Credentials Provider)
├── prisma/               # ORM configuration
│   ├── schema.prisma     # Entity-Relationship diagram for PostgreSQL
│   └── seed.ts           # Mock database seeding script
├── types/                # Shared TypeScript models
│   └── index.ts          # Type declarations
├── utils/                # General helpers
│   └── index.ts          # Formatting functions & predictor heuristic math
├── .env                  # Environment configuration
└── README.md             # Documentation
```

---

## 🚀 Key Features Built

1. **College Listing & Filters (Catalog)**:
   - Live name-based search with debounced keystrokes to minimize API calls.
   - Robust filtering by Location, Annual Fees (range slider), and Minimum Academic Ratings.
   - Dynamic sorting options (by rating, ascending/descending fees, and placements).
   - Pulse-animated skeleton loaders for smooth content loading states.
   - Interactive grids with instant compare checklists and heart saving indicators.

2. **College Details Page**:
   - High-quality image carousel.
   - Tabbed view: **Overview**, **Courses & Fees** (tabular fee rates), **Placements** (Highest/Average package and placement %), and **Reviews**.
   - Review submission form allowing logged-in students to rate (1 to 5 stars) and write comments.
   - Sticky sidebar panel displaying quick metrics.

3. **Comparison Matrix**:
   - Compare up to 3 colleges side-by-side.
   - Clean tabular matrix listing location, ratings, tuition fees, placement averages, highest packages, placement rate, and courses.
   - Interactive search-to-add dropdown for empty slots.
   - Quick remove buttons to clear slots dynamically.

4. **Authentication & Student Dashboard**:
   - Protected dashboard containing personal profile card and saved universities list.
   - Sign up and Credentials Log in system via NextAuth.
   - Success and error toast notifications for forms, compare selections, and saving.
   - Full dark/light mode toggle with system preference recognition.

5. **Bonus Admission Predictor**:
   - Calculates admission probability (High, Medium, Low) for all colleges in the database based on the student's high school board score percentage.

---

## 🛠️ Step-by-Step Local Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher)
- [PostgreSQL](https://www.postgresql.org/) database server (locally installed or hosted on Supabase/Neon)

### 1. Database Configuration
Rename or configure the `.env` file in the root directory. Replace the `DATABASE_URL` with your active PostgreSQL connection string:
```env
DATABASE_URL="postgresql://[user]:[password]@[host]:[port]/[database_name]?schema=public"
```
*(If you want to quickly test using SQLite instead of PostgreSQL, change `provider = "postgresql"` to `provider = "sqlite"` in `prisma/schema.prisma` and replace the DATABASE_URL value with `"file:./dev.db"`).*

### 2. Install Dependencies
Run the command below in the project root to install the packages:
```bash
npm install
```

### 3. Generate Prisma Client
Build the database client bindings:
```bash
npx prisma generate
```

### 4. Push Database Schema
Create the tables in your PostgreSQL database:
```bash
npx prisma db push
```

### 5. Seed Initial Data
Populate the database with realistic colleges, courses, placements, and reviews:
```bash
npx prisma db seed
```

### 6. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Test Credentials
To test the protected dashboard, reviews, and favorites features, log in using the pre-seeded account:
- **Email**: `student@college.edu`
- **Password**: `password123`

---

## 📡 REST API Reference

| Method | Route | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/colleges` | Fetches colleges with pagination, search, and filters. | No |
| **GET** | `/api/colleges/:id` | Returns full details of a specific college with reviews. | No |
| **POST** | `/api/auth/signup` | Registers a new student account (hashes password). | No |
| **GET** | `/api/save-college` | Returns user's saved college IDs & full details. | Yes |
| **POST** | `/api/save-college` | Toggles save status (Save/Unsave) for a college. | Yes |
| **POST** | `/api/colleges/:id/reviews` | Submits a star rating and comment for a college. | Yes |

---

## 📦 Deployment to Vercel

1. Create a PostgreSQL database on [Supabase](https://supabase.com/) or [Neon](https://neon.tech/).
2. Push your Prisma schema to the database using `npx prisma db push` with your production connection string.
3. Import the repository into your [Vercel](https://vercel.com/) dashboard.
4. Add the following environment variables in Vercel:
   - `DATABASE_URL`: Production PostgreSQL connection string.
   - `NEXTAUTH_URL`: Your Vercel deployment URL (e.g., `https://your-app.vercel.app`).
   - `NEXTAUTH_SECRET`: A long random secret key (e.g. generated via `openssl rand -base64 32`).
5. Vercel will build and launch your application automatically.
