# Library Management System API

RESTful backend using Node.js, Express, MongoDB, Mongoose and JWT with MVC architecture.

## Setup
1. Install Node.js 18+ and MongoDB (local or Atlas).
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `MONGO_URI` and a strong `JWT_SECRET`.
4. Run `npm run dev` (or `npm start`).

Base URL: `http://localhost:5000`

## Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/books | Public |
| GET | /api/books/:id | Public |
| POST | /api/books | Authenticated |
| PUT | /api/books/:id | Owner/Admin |
| DELETE | /api/books/:id | Owner/Admin |
| POST | /api/borrow | Authenticated |
| PUT | /api/borrow/:id/return | Borrower/Admin |
| GET | /api/users/profile | Authenticated |
| PUT | /api/users/profile | Authenticated |
| GET | /api/users/borrowed-books | Authenticated |

## Examples
Register: `POST /api/auth/register`
```json
{"fullName":"Test User","email":"test@example.com","password":"password123","phoneNumber":"01700000000"}
```
Login: `POST /api/auth/login`
```json
{"email":"test@example.com","password":"password123"}
```
Send JWT on protected routes: `Authorization: Bearer YOUR_TOKEN`.

Create book: `POST /api/books`
```json
{"title":"Learning JavaScript","author":"John Doe","category":"Programming","isbn":"9780000000001","publishedYear":2024,"description":"Beginner friendly","availableCopies":5}
```
List books: `GET /api/books?search=JavaScript&category=Programming&page=1&limit=10&sort=newest`.
Borrow: `POST /api/borrow` with `{"bookId":"BOOK_ID"}`.

All responses use `{success, message, data}` for success and `{success, message}` for errors.

The first registered account has role User. To create an Admin, update the role directly in MongoDB; public registration intentionally cannot assign Admin. Never commit .env. For production, add rate limiting and use MongoDB transactions for multi-document borrow/return workflows.
