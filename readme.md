# ⚡ ByteCart — Modern Full-Stack MERN eCommerce Platform

**ByteCart** is a full-featured, responsive eCommerce web application built with the **MERN** stack (**M**ongoDB, **E**xpress.js, **R**eact, **N**ode.js). It provides a complete online shopping experience for customers—including product discovery, reviews, persistent cart management, and **Stripe** card/wallet checkout—alongside a role-protected **Admin Dashboard** for managing inventory, product image uploads, users, and order fulfillment.

Under the hood, ByteCart uses **Redux Toolkit & RTK Query** for client-side state and API caching, **JWT stored in HTTP-Only cookies** for authentication, and **Mongoose ODM** with server-side price calculation and Stripe `PaymentIntent` verification to keep transactions secure.

---

## 🏗️ System Architecture & Workflow Visuals

### Full-Stack Architecture
![ByteCart Full-Stack MERN Architecture](docs/images/architecture-workflow.jpg)

### Customer & Admin Workflow
![ByteCart Customer & Admin Workflow](docs/images/checkout-workflow.jpg)

---

## 📊 Interactive Workflow Diagrams

### 1. Application Architecture Flow
```mermaid
flowchart LR
    subgraph Client["Frontend (React 18 + Redux Toolkit)"]
        UI["React-Bootstrap UI & Screens"]
        Router["React Router v6 (Public / Private / Admin)"]
        RTK["RTK Query & Cart/Auth Slices"]
        StripeUI["Stripe Elements"]
    end

    subgraph Server["Backend API (Node.js + Express)"]
        AuthMW["JWT Cookie Auth & Admin Middleware"]
        Routes["REST Routes: /products, /users, /orders, /upload"]
        Upload["Multer Local Image Upload"]
        StripeHelper["Stripe Server SDK"]
    end

    subgraph Data["External Services & Storage"]
        Mongo[("MongoDB & Mongoose")]
        StripeAPI["Stripe Payment API"]
        Disk["Local /uploads Storage"]
    end

    UI --> Router --> RTK
    UI --> StripeUI
    RTK -- "HTTP / JSON + HTTP-Only Cookies" --> AuthMW --> Routes
    Routes --> Mongo
    Routes --> Upload --> Disk
    Routes --> StripeHelper --> StripeAPI
```

### 2. Order Placement & Stripe Payment Sequence
```mermaid
sequenceDiagram
    actor Customer
    participant React as Frontend (React + RTK Query)
    participant API as Express Backend
    participant DB as MongoDB
    participant Stripe as Stripe API

    Customer->>React: Fill Shipping & Review Order
    React->>API: POST /api/orders (orderItems, shippingAddress, paymentMethod)
    API->>DB: Fetch DB product prices & compute totals (calcPrices)
    API->>DB: Save Order (isPaid = false)
    API-->>React: 201 Created (Order ID)

    React->>API: GET /api/config/stripe
    API-->>React: Stripe Publishable Key
    React->>API: POST /api/orders/:id/stripe-payment-intent
    API->>Stripe: Create PaymentIntent (amount in cents)
    Stripe-->>API: client_secret
    API-->>React: client_secret

    Customer->>Stripe: Confirm Card/Wallet Payment via Stripe Elements
    Stripe-->>React: PaymentIntent status = succeeded
    React->>API: PUT /api/orders/:id/pay (paymentId)
    API->>Stripe: Retrieve & verify PaymentIntent status
    API->>DB: Check duplicate transaction & mark Order as Paid
    API-->>React: Updated Paid Order
```

### 3. Authentication & Role-Based Access Flow
```mermaid
flowchart TD
    A["User Submits Login / Register"] --> B["POST /api/users/auth or /api/users"]
    B --> C["Verify Password (bcryptjs)"]
    C --> D["Sign JWT & Set HTTP-Only Cookie"]
    D --> E{"Protected Route Request"}
    E --> F["protect middleware verifies JWT cookie"]
    F -->|Valid Customer| G["Access Profile, Checkout & My Orders"]
    F -->|isAdmin = true| H["admin middleware grants Admin Dashboard"]
    F -->|Missing / Invalid| I["401 Unauthorized / 403 Forbidden"]
```

---

## 🚀 Features

### 🛍️ Customer Experience
- **Product Catalog:** Browse paginated products, search by keyword, and explore top-rated items via the homepage carousel.
- **Product Details & Reviews:** View high-resolution product images, stock availability, ratings, and submit authenticated customer reviews.
- **Shopping Cart:** Real-time quantity updates, automatic subtotal/tax/shipping calculation, and `localStorage` persistence.
- **Guided Checkout Workflow:** Multi-step checkout (`Shipping` → `Payment Method` → `Place Order`) with server-side price verification.
- **Stripe Payment Processing:** Integrated `@stripe/react-stripe-js` Elements checkout backed by server-generated `PaymentIntent` and verification.
- **User Accounts:** Secure authentication with JWT in HTTP-Only cookies, profile management, and order history tracking.

### 🛡️ Admin Management
- **Product Management:** Create, edit, and delete products, plus upload product images via Multer (`/api/upload`).
- **Order Management:** Inspect all customer orders, track payment status, and mark orders as delivered.
- **User Management:** View registered users, toggle admin privileges, and delete user accounts.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, React Router v6, React-Bootstrap, React Icons, React-Toastify |
| **State Management** | Redux Toolkit & RTK Query |
| **Backend** | Node.js, Express.js (ES Modules) |
| **Database** | MongoDB & Mongoose ODM |
| **Authentication** | JSON Web Tokens (JWT) in HTTP-Only Cookies & `bcryptjs` |
| **Payments** | Stripe REST API & `@stripe/react-stripe-js` / `@stripe/stripe-js` |
| **File Storage** | Multer for local product image uploads (`/uploads`) |

---

## 📁 Project Structure

```text
ByteCart/
├── backend/
│   ├── config/           # Database connection (db.js) & Node polyfill
│   ├── controllers/      # Route controllers for products, users, and orders
│   ├── data/             # Sample seed data (products.js, users.js)
│   ├── middleware/       # Auth (JWT & admin), ObjectId check, and error handlers
│   ├── models/           # Mongoose schemas (Product, User, Order)
│   ├── routes/           # Express REST API routes
│   ├── utils/            # Price calculation, JWT cookie helper, Stripe helpers
│   ├── seeder.js         # Database population/reset script
│   └── server.js         # Express app & server entry point
├── docs/
│   └── images/           # Architecture and workflow diagrams
├── frontend/
│   ├── public/           # Static assets, HTML shell, and manifest
│   └── src/
│       ├── assets/       # Custom Bootstrap & app styles
│       ├── components/   # Reusable UI (Header, Footer, StripePaymentForm, etc.)
│       ├── screens/      # Customer screens & Admin management screens
│       ├── slices/       # Redux slices and RTK Query API endpoints
│       ├── App.js        # Root layout with ToastContainer
│       ├── index.js      # React Router v6 route definitions
│       └── store.js      # Redux store configuration
├── .env.example          # Environment variables template
├── .gitignore            # Ignored files (.env, node_modules, builds, uploads)
└── package.json          # Root scripts & backend dependencies
```

---

## ⚙️ Quick Start Guide

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas cluster)
- [Stripe](https://stripe.com/) account (Test API keys for local payments)

### 2. Environment Setup
Copy [.env.example](.env.example) to `.env` in the root directory and fill in your credentials:

```bash
cp .env.example .env
```

Environment variables defined in `.env.example`:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/ByteCart?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
PAGINATION_LIMIT=8
STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
STRIPE_SECRET_KEY=sk_test_your_secret_key
```

### 3. Install Dependencies
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
npm install --prefix frontend
```

### 4. Seed Database (Optional)
Populate your MongoDB database with sample products and demo user accounts:

```bash
# Import sample data
npm run data:import

# Destroy all seeded data
npm run data:destroy
```

#### Demo User Accounts
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@email.com` | `123456` |
| **Customer** | `john@email.com` | `123456` |
| **Customer** | `jane@email.com` | `123456` |

### 5. Run the Application
```bash
# Run both backend and frontend concurrently in development mode
npm run dev
```

- **Frontend:** [http://localhost:3000](http://localhost:3000)
- **Backend API:** [http://localhost:5000](http://localhost:5000)

---

## 📡 API Endpoints Reference

### Products (`/api/products`)
- `GET /api/products` — Fetch paginated products (supports `?keyword=` and `?pageNumber=`)
- `GET /api/products/top` — Fetch top-rated products
- `GET /api/products/:id` — Fetch single product details
- `POST /api/products` — Create a sample product *(Admin only)*
- `PUT /api/products/:id` — Update product details *(Admin only)*
- `DELETE /api/products/:id` — Delete a product *(Admin only)*
- `POST /api/products/:id/reviews` — Submit a product review *(Private)*

### Users & Auth (`/api/users`)
- `POST /api/users/auth` — Authenticate user & set JWT cookie
- `POST /api/users` — Register a new user
- `POST /api/users/logout` — Clear JWT cookie
- `GET /api/users/profile` — Get logged-in user profile *(Private)*
- `PUT /api/users/profile` — Update logged-in user profile *(Private)*
- `GET /api/users` — List all users *(Admin only)*
- `GET /api/users/:id` — Get user by ID *(Admin only)*
- `PUT /api/users/:id` — Update user role/details *(Admin only)*
- `DELETE /api/users/:id` — Delete user *(Admin only)*

### Orders & Payments (`/api/orders` & `/api/config/stripe`)
- `POST /api/orders` — Create a new order *(Private)*
- `GET /api/orders/mine` — Get logged-in user's orders *(Private)*
- `GET /api/orders/:id` — Get order details by ID *(Private)*
- `POST /api/orders/:id/stripe-payment-intent` — Create a Stripe `PaymentIntent` *(Private)*
- `PUT /api/orders/:id/pay` — Verify Stripe payment & mark order paid *(Private)*
- `PUT /api/orders/:id/deliver` — Mark order as delivered *(Admin only)*
- `GET /api/orders` — Get all orders *(Admin only)*
- `GET /api/config/stripe` — Retrieve Stripe publishable key

### File Uploads (`/api/upload`)
- `POST /api/upload` — Upload a product image (`jpg`, `jpeg`, `png`, `webp`) via Multer

---

## 📄 License
This project is open-source under the **MIT License**.
