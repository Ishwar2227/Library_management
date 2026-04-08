# CampusShelf

A startup-style MVP for a college second-hand book marketplace built with Node.js, Express, MongoDB, JWT authentication, and a responsive HTML/CSS/JavaScript frontend.

## Features

- College-domain registration and JWT login
- Bcrypt password hashing
- Buyer, seller, and admin roles
- Seller verification requests through college email or ID card upload
- Admin review dashboard for approving or rejecting seller applications
- Verified-seller-only book listing flow with image uploads
- Search and live filters by title, branch, semester, and price range
- Book detail page with seller contact through WhatsApp
- Seller ratings and review system
- Mobile-friendly UI with separate pages for home, auth, seller, admin, and book details

## Stack

- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Node.js, Express
- Database: MongoDB with Mongoose
- Auth: JWT
- Uploads: Multer

## Project Structure

```text
public/
  assets/css/
  assets/js/
src/
  config/
  controllers/
  middleware/
  models/
  routes/
  utils/
uploads/
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
copy .env.example .env
```

3. Update `.env` values:

- `MONGODB_URI`
- `JWT_SECRET`
- `COLLEGE_EMAIL_DOMAIN`
- `ADMIN_EMAIL`

4. Start the server:

```bash
npm run dev
```

5. Open:

```text
http://localhost:5000
```

## Notes

- The user whose email matches `ADMIN_EMAIL` becomes the admin account on registration.
- Uploaded files are saved under `uploads/books` and `uploads/verifications`.
- WhatsApp contact uses the seller's saved WhatsApp number.
