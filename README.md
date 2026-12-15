# BookShelf Tracker — Book Review & Reading Tracker

## Project Overview
**BookShelf Tracker** is a full-stack Book Review & Reading Tracker web application built for the **Advanced Database Lab** course. It features a warm editorial reading platform UI where users can browse, search, filter, and sort books, manage personal reading shelves (`Want to Read`, `Currently Reading`, `Completed`, `On Hold`), track page-by-page reading progress, write/edit/delete reviews, and manage catalog content through an Admin Dashboard.

---

## Group Credits
- **Musa Salman** (`01-134232-151`)
- **Abdul Suboor Khan** (`01-134232-011`)
- **BS Computer Science, Section 7-B**

---

## Technologies Used
- **Backend:** Node.js, Express.js, bcryptjs, jsonwebtoken, dotenv
- **Database Architecture (Prepared):** Mongoose schemas (`User`, `Book`, `UserBook`, `Review`)
- **Temporary Development Data Layer:** Local JSON repository (`data/devStore.js` → `data/dev-db.json`)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Tailwind CSS CDN, Fetch API

---

## Features
- **Explore Books:** Hero search bar, Featured & Popular books, Recently Added books, genre filter pills, sort by rating/publication year/newest, book details modal.
- **My Library:** Four shelves (`Want to Read`, `Currently Reading`, `Completed`, `On Hold`), progress bar and percentage, update `currentPage` and `totalPages`, change status, remove books.
- **Reviews & Ratings:** 1–5 star selector, submit/edit/delete personal reviews, automatic average rating and review count recalculation.
- **Authentication & Roles:** Registration with password confirmation, JWT login, `reader` and `admin` roles, demo quick-fill buttons.
- **Admin Dashboard:** Live statistics, Add/Edit/Delete books, view registered users, moderate/delete reviews.

---

## Project Structure
```text
book-review-tracker/
├── config/
│   └── database.js
├── controllers/
│   ├── adminController.js
│   ├── authController.js
│   ├── bookController.js
│   ├── reviewController.js
│   └── trackerController.js
├── data/
│   └── devStore.js
├── middleware/
│   ├── adminMiddleware.js
│   └── authMiddleware.js
├── models/
│   ├── Book.js
│   ├── Review.js
│   ├── User.js
│   └── UserBook.js
├── public/
│   ├── css/style.css
│   ├── js/
│   │   ├── admin.js
│   │   ├── app.js
│   │   ├── auth.js
│   │   ├── books.js
│   │   └── tracker.js
│   └── index.html
├── routes/
│   ├── adminRoutes.js
│   ├── authRoutes.js
│   ├── bookRoutes.js
│   ├── reviewRoutes.js
│   └── trackerRoutes.js
├── scripts/
│   └── seed.js
├── services/
│   └── bookService.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

---

## Database Schema (Prepared in `/models`)
1. **User (`users`):** `name`, `email` (unique), `password` (bcrypt), `role` (`reader` | `admin`), `createdAt`.
2. **Book (`books`):** `title`, `author`, `description`, `genre`, `isbn` (unique), `coverImage`, `publicationYear`, `totalPages`, `averageRating`, `reviewCount`, `createdAt`.
3. **UserBook (`userbooks`):** `user` (ref `User`), `book` (ref `Book`), `status` (`want-to-read` | `reading` | `completed` | `on-hold`), `currentPage`, `startedAt`, `completedAt`, `createdAt`. Compound unique index `{ user: 1, book: 1 }`.
4. **Review (`reviews`):** `user` (ref `User`), `book` (ref `Book`), `rating` (1–5), `comment`, `createdAt`, `updatedAt`. Compound unique index `{ user: 1, book: 1 }`.

### Advanced Database Concepts
- `ObjectId` references and population
- Unique constraints (`email`, `isbn`) and compound unique indexes (`user + book`)
- Text index on `{ title: 'text', author: 'text' }` and sort/filter indexes
- Aggregation pipeline in `Review.recalculateBookRating(bookId)` (`$match`, `$group`, `$avg`, `$sum`)
- Pre-save validation (`currentPage <= totalPages`, auto-completion)
- Cascading deletion when removing a book

---

## API Documentation
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Books:** `GET /api/books`, `GET /api/books/:id`, `POST /api/books`, `PUT /api/books/:id`, `DELETE /api/books/:id`
- **Tracker:** `GET /api/tracker`, `POST /api/tracker`, `PUT /api/tracker/:id`, `DELETE /api/tracker/:id`
- **Reviews:** `GET /api/reviews/book/:bookId`, `POST /api/reviews`, `PUT /api/reviews/:id`, `DELETE /api/reviews/:id`
- **Admin:** `GET /api/admin/stats`, `GET /api/admin/users`
- **Health:** `GET /api/health`

---

## Installation & Local Development (Temporary Development Mode)
1. Navigate to `book-review-tracker/`:
   ```bash
   cd book-review-tracker
   npm install
   ```
2. Ensure `.env` has `DATA_MODE=temporary-dev` and `PORT=5000`.
3. Start the server:
   ```bash
   npm start
   ```
4. Open [http://localhost:5000](http://localhost:5000).

### Temporary Development Mode Explanation
During Phase 1 & 2, `DATA_MODE=temporary-dev` skips MongoDB connection in `config/database.js` and uses `data/devStore.js` (persisted to `data/dev-db.json`). `/api/health` and `/api/admin/stats` truthfully report `mode: "temporary-dev"` and `mongoConnected: false`.

### Demo Credentials
- **Admin:** `admin@booktracker.com` / `admin123`
- **Reader:** `reader@booktracker.com` / `reader123`

---

## Future MongoDB Atlas Integration & Render Deployment
1. Set `MONGODB_URI` in `.env` and switch `DATA_MODE=mongodb` (Phase 3/4) to swap repository calls to the Mongoose models in `/models` and seed via `scripts/seed.js`.
2. For Render: deploy as a single Node Web Service (`npm install` / `npm start`) with `PORT`, `MONGODB_URI`, and `JWT_SECRET` configured in Render Environment Variables.
