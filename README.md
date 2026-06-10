# AuraStore | Premium E-Commerce Experience

AuraStore is a state-of-the-art, full-featured e-commerce platform built with **Next.js (App Router)**, **MongoDB/Mongoose**, **Stripe API**, and **Docker**. 

Developed by: **Krishna Mullappilly Unnikrishnan**

---

## Technical Stack

- **Frontend/Backend APIs**: Next.js App Router (React, Node.js API routes)
- **Styling**: Tailwind CSS & Vanilla CSS (glowing gradients, glassmorphism, responsive grid layouts)
- **Database**: MongoDB (via Mongoose ODM) containerized with Docker
- **Payments**: Stripe Checkout Gateway
- **State Management**: AppContext (Cart, Authentication, Checkout)
- **Security**: Custom JWT tokens stored in HTTP-only cookies

---

## Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

---

## Step-by-Step Local Setup Guide

### 1. Start the MongoDB Database
Spin up the containerized MongoDB and Mongo Express instances using Docker Compose:
```bash
docker compose up -d
```
*This starts MongoDB on port `27017` and Mongo Express (database dashboard viewer) on port `8081`.*

### 2. Configure Environment variables
Create a `.env` file in the root directory. A template has been pre-populated:
```env
# MongoDB Connection Address (pointing to your Docker instance)
MONGODB_URI=mongodb://127.0.0.1:27017/ecommerce

# JWT Secret for cookie authentication
JWT_SECRET=ecommerce_jwt_secret_token_krishna_unnikrishnan_2026

# Stripe Credentials (replace placeholders with your Stripe Developer dashboard keys)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...

# Main Redirect App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Install Dependencies
Run the package installer:
```bash
npm install
```

### 4. Seed the Database
Launch the local Next.js development server:
```bash
npm run dev
```
In your browser, visit the seeding API route to populate the database with default admin/customer credentials and 7 premium products:
- `http://localhost:3000/api/seed`

---

## Seed Authentication Accounts

Once seeded, you can sign in using these default credentials:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@ecommerce.com` | `admin123` |
| **Customer** | `customer@ecommerce.com` | `customer123` |

---

## Development Operations

### Start local dev server:
```bash
npm run dev
```
Navigate to `http://localhost:3000` to browse the store.

### Build and compile check:
```bash
npm run build
```
