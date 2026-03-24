# FutureMart - Multi-Vendor Order & Inventory Management Backend

A comprehensive backend system for a multi-vendor e-commerce platform built with Node.js, Express.js, and MongoDB.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Assumptions](#assumptions)

## Features

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin, Vendor, Customer)
- Vendor approval workflow
- Password hashing with bcrypt
- Rate limiting on authentication endpoints

### Product Management
- Vendors can add, update, delete their own products
- Unique SKU validation
- Soft delete for products
- Product search and filtering
- Category management

### Order Management
- Customers can place orders with multiple items
- Atomic stock updates with transactions
- Order status workflow (placed → confirmed → packed → shipped → delivered)
- Order cancellation with stock restoration
- Human-readable order numbers

### Inventory/Stock Management
- Automatic stock reduction on order placement
- Stock restoration on order cancellation
- Stock change history/audit logs
- Admin stock adjustments

### Admin Dashboard
- Platform statistics (users, products, orders, revenue)
- Top 5 vendors by sales
- Top 5 selling products
- Revenue reports with date filtering

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Security**: helmet, cors, express-rate-limit

## Project Structure

```
futuremart-backend/
├── src/
│   ├── config/
│   │   ├── db.js              # Database connection
│   │   └── constants.js       # Application constants
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── product.controller.js
│   │   ├── order.controller.js
│   │   ├── stockLog.controller.js
│   │   └── admin.controller.js
│   ├── middleware/
│   │   ├── auth.js            # Authentication middleware
│   │   ├── errorHandler.js    # Global error handler
│   │   └── rateLimiter.js     # Rate limiting
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   └── StockLog.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── product.routes.js
│   │   ├── order.routes.js
│   │   ├── stockLog.routes.js
│   │   └── admin.routes.js
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── product.validator.js
│   │   └── order.validator.js
│   ├── utils/
│   │   ├── helpers.js         # Utility functions
│   │   └── seed.js            # Database seeding
│   └── server.js              # Application entry point
├── .env                       # Environment variables
├── .env.example               # Environment template
├── .gitignore
├── package.json
└── README.md
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd futuremart-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start MongoDB**
   - Make sure MongoDB is running on your machine
   - Default connection: `mongodb://localhost:27017/futuremart`

5. **Seed the database (optional)**
   ```bash
   npm run seed
   ```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment mode | development |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/futuremart |
| `JWT_SECRET` | JWT signing secret | (required) |
| `JWT_EXPIRE` | JWT expiration time | 7d |
| `ADMIN_EMAIL` | Admin email for seeding | admin@futuremart.com |
| `ADMIN_PASSWORD` | Admin password for seeding | Admin@123 |

## Running the Application

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

**Seed database:**
```bash
npm run seed
```

The server will start at `http://localhost:5000`

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/auth/register/customer` | Register customer | Public |
| POST | `/auth/register/vendor` | Register vendor | Public |
| POST | `/auth/login` | Login | Public |
| GET | `/auth/me` | Get profile | Private |
| PUT | `/auth/me` | Update profile | Private |

### User Management (Admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users/vendors` | Get all vendors |
| GET | `/users/vendors/pending` | Get pending vendors |
| PUT | `/users/vendors/:id/approve` | Approve vendor |
| PUT | `/users/vendors/:id/reject` | Reject vendor |
| GET | `/users/customers` | Get all customers |
| GET | `/users/:id` | Get user by ID |
| PUT | `/users/:id/deactivate` | Deactivate user |
| PUT | `/users/:id/activate` | Activate user |

### Product Management

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/products` | List all active products | Public |
| GET | `/products/categories` | Get categories | Public |
| GET | `/products/:id` | Get single product | Public |
| GET | `/products/vendor/my-products` | Get vendor's products | Vendor |
| POST | `/products` | Create product | Vendor |
| PUT | `/products/:id` | Update product | Vendor |
| DELETE | `/products/:id` | Delete product | Vendor |

### Order Management

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/orders` | Place order | Customer |
| GET | `/orders/my-orders` | Get customer orders | Customer |
| PUT | `/orders/:id/cancel` | Cancel order | Customer |
| GET | `/orders/vendor-orders` | Get vendor orders | Vendor |
| PUT | `/orders/:id/status` | Update order status | Vendor/Admin |
| GET | `/orders` | Get all orders | Admin |
| GET | `/orders/:id` | Get order details | Private |

### Stock Logs

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/stock-logs/my-products` | Get vendor's stock logs | Vendor |
| GET | `/stock-logs/product/:id` | Get product stock logs | Vendor/Admin |
| GET | `/stock-logs` | Get all stock logs | Admin |
| POST | `/stock-logs/adjust` | Adjust stock | Admin |

### Admin Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/dashboard` | Get statistics |
| GET | `/admin/top-vendors` | Top 5 vendors by sales |
| GET | `/admin/top-products` | Top 5 selling products |
| GET | `/admin/revenue-report` | Revenue report |
| GET | `/admin/recent-activities` | Recent activities |

## Database Schema

### User
- `name`, `email`, `password`, `role`, `phone`, `address`
- Vendor fields: `vendorStatus`, `businessName`, `businessDescription`

### Product
- `productName`, `description`, `price`, `discountPrice`, `stock`
- `sku` (unique), `category`, `vendorId`, `status`, `isDeleted`

### Order
- `orderNumber`, `customerId`, `items[]`, `totalAmount`
- `orderStatus`, `paymentStatus`, `address`, `statusHistory[]`

### StockLog
- `productId`, `previousStock`, `newStock`, `changeType`
- `changedBy`, `orderId`, `note`

## Assumptions

1. **Payment Integration**: Payment is simulated; `paymentStatus` is set to `paid` when order is delivered.

2. **Revenue Calculation**: Revenue stats are based on orders that are either `delivered` or have `paymentStatus: paid`.

3. **Order Status Flow**: Follows strict transitions:
   - `placed` → `confirmed` → `packed` → `shipped` → `delivered`
   - Cancellation only allowed when status is `placed`

4. **Vendor Approval**: Vendors must be approved by admin before they can add products.

5. **Stock Management**: Stock updates are atomic using MongoDB transactions.

6. **Soft Delete**: Products are soft-deleted to maintain order history integrity.

7. **Single Currency**: All prices are in INR (Indian Rupees).

8. **Image Storage**: Product images are stored as URL strings (actual image upload not implemented).

## Sample Seed Data Credentials

After running `npm run seed`:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@futuremart.com | Admin@123 |
| Vendor (Approved) | vendor1@futuremart.com | Vendor@123 |
| Vendor (Approved) | vendor2@futuremart.com | Vendor@123 |
| Vendor (Pending) | vendor3@futuremart.com | Vendor@123 |
| Customer | john@customer.com | Customer@123 |
| Customer | jane@customer.com | Customer@123 |

## Error Handling

The API uses consistent error response format:

```json
{
  "success": false,
  "message": "Error description"
}
```

Validation errors include detailed field-level errors:

```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    { "field": "email", "message": "Please provide a valid email" }
  ]
}
```

## Security Features

- Password hashing with bcrypt
- JWT authentication
- Rate limiting on login (5 attempts/15 min)
- Input validation and sanitization
- Helmet.js security headers
- CORS enabled

## License

ISC
