# FutureMart - Multi-Vendor E-Commerce Backend

## Project Documentation

---

## 1. PROJECT INTRODUCTION

**Project Name:** FutureMart - Multi-Vendor Order & Inventory Management System

**Developer:** Rajat Mittal

**Technology Stack:**

| Layer | Technology |
|-------|------------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB with Mongoose ODM |
| Authentication | JWT (JSON Web Tokens) |
| Password Security | bcryptjs |
| Validation | express-validator |
| Security | Helmet, CORS, Rate Limiting |

---

## 2. PROBLEM STATEMENT

Build a backend system for a multi-vendor e-commerce platform where:
- **Admins** can manage vendors, view analytics, and control inventory
- **Vendors** can list products, manage stock, and fulfill orders
- **Customers** can browse products, place orders, and track deliveries

---

## 3. KEY FEATURES IMPLEMENTED

### Authentication & Authorization
- JWT-based secure authentication
- Role-based access control (Admin, Vendor, Customer)
- Vendor approval workflow (Pending → Approved/Rejected)
- Password hashing with bcrypt
- Rate limiting on login (prevents brute force attacks)

### Product Management
- CRUD operations for products
- Unique SKU validation
- Category-based filtering
- Search functionality
- Soft delete (preserves order history)

### Order Management
- Multi-item order placement
- Atomic stock updates using MongoDB transactions
- Order status workflow: `placed → confirmed → packed → shipped → delivered`
- Order cancellation with automatic stock restoration

### Inventory/Stock Management
- Automatic stock reduction on order
- Stock restoration on cancellation
- Complete audit trail of stock changes
- Admin can manually adjust stock

### Admin Dashboard
- Platform statistics
- Top 5 vendors by sales
- Top 5 selling products
- Revenue reports with date filtering

---

## 4. DATABASE SCHEMA

### User Model
```
- name, email, password, role, phone, address
- Vendor fields: vendorStatus, businessName, businessDescription
```

### Product Model
```
- productName, description, price, discountPrice, stock
- sku (unique), category, vendorId, status, isDeleted
```

### Order Model
```
- orderNumber, customerId, items[], totalAmount
- orderStatus, paymentStatus, address, statusHistory[]
```

### StockLog Model
```
- productId, previousStock, newStock, changeType
- changedBy, orderId, note
```

---

## 5. COMPLETE API DOCUMENTATION

### Base URL: `http://localhost:5000/api`

---

### AUTHENTICATION APIs

#### 1. Register Customer
- **URL:** `/api/auth/register/customer`
- **Method:** `POST`
- **Auth Required:** No

**Body (JSON):**
```json
{
  "name": "Test Customer",
  "email": "testcustomer@example.com",
  "password": "Test@123",
  "phone": "9876543210",
  "address": {
    "street": "123 Test Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "zipCode": "400001"
  }
}
```

---

#### 2. Register Vendor
- **URL:** `/api/auth/register/vendor`
- **Method:** `POST`
- **Auth Required:** No

**Body (JSON):**
```json
{
  "name": "Test Vendor",
  "email": "testvendor@example.com",
  "password": "Test@123",
  "phone": "9876543211",
  "businessName": "Test Store",
  "businessDescription": "A test store for testing"
}
```

---

#### 3. Login
- **URL:** `/api/auth/login`
- **Method:** `POST`
- **Auth Required:** No

**Body (JSON):**
```json
{
  "email": "admin@futuremart.com",
  "password": "Admin@123"
}
```

**Response:** Returns JWT token

---

#### 4. Get My Profile
- **URL:** `/api/auth/me`
- **Method:** `GET`
- **Auth Required:** Yes (Any role)

**Headers:**
```
Authorization: Bearer <token>
```

---

### USER MANAGEMENT APIs (Admin Only)

#### 5. Get All Vendors
- **URL:** `/api/users/vendors?page=1&limit=10`
- **Method:** `GET`
- **Auth Required:** Yes (Admin)

---

#### 6. Get Pending Vendors
- **URL:** `/api/users/vendors/pending`
- **Method:** `GET`
- **Auth Required:** Yes (Admin)

---

#### 7. Approve Vendor
- **URL:** `/api/users/vendors/:vendorId/approve`
- **Method:** `PUT`
- **Auth Required:** Yes (Admin)

---

#### 8. Reject Vendor
- **URL:** `/api/users/vendors/:vendorId/reject`
- **Method:** `PUT`
- **Auth Required:** Yes (Admin)

---

#### 9. Get All Customers
- **URL:** `/api/users/customers`
- **Method:** `GET`
- **Auth Required:** Yes (Admin)

---

### PRODUCT APIs

#### 10. Get All Products (Public)
- **URL:** `/api/products?page=1&limit=10`
- **Method:** `GET`
- **Auth Required:** No

**Optional Query Parameters:**
```
?page=1&limit=10&category=Electronics&search=phone&minPrice=100&maxPrice=5000
```

---

#### 11. Get Categories
- **URL:** `/api/products/categories`
- **Method:** `GET`
- **Auth Required:** No

---

#### 12. Get Single Product
- **URL:** `/api/products/:productId`
- **Method:** `GET`
- **Auth Required:** No

---

#### 13. Get My Products (Vendor)
- **URL:** `/api/products/vendor/my-products`
- **Method:** `GET`
- **Auth Required:** Yes (Vendor)

---

#### 14. Create Product (Vendor)
- **URL:** `/api/products`
- **Method:** `POST`
- **Auth Required:** Yes (Approved Vendor)

**Body (JSON):**
```json
{
  "productName": "Test Product",
  "description": "This is a test product description",
  "price": 999,
  "discountPrice": 799,
  "stock": 50,
  "sku": "TEST-001",
  "category": "Electronics"
}
```

---

#### 15. Update Product (Vendor)
- **URL:** `/api/products/:productId`
- **Method:** `PUT`
- **Auth Required:** Yes (Vendor - Owner)

**Body (JSON):**
```json
{
  "price": 1099,
  "stock": 60
}
```

---

#### 16. Delete Product (Vendor)
- **URL:** `/api/products/:productId`
- **Method:** `DELETE`
- **Auth Required:** Yes (Vendor - Owner)

---

### ORDER APIs

#### 17. Place Order (Customer)
- **URL:** `/api/orders`
- **Method:** `POST`
- **Auth Required:** Yes (Customer)

**Body (JSON):**
```json
{
  "items": [
    {
      "productId": "PRODUCT_ID_HERE",
      "quantity": 2
    }
  ],
  "address": {
    "street": "123 Main Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "zipCode": "400001"
  }
}
```

---

#### 18. Get My Orders (Customer)
- **URL:** `/api/orders/my-orders`
- **Method:** `GET`
- **Auth Required:** Yes (Customer)

---

#### 19. Cancel Order (Customer)
- **URL:** `/api/orders/:orderId/cancel`
- **Method:** `PUT`
- **Auth Required:** Yes (Customer)

**Body (JSON):**
```json
{
  "reason": "Changed my mind"
}
```

---

#### 20. Get Vendor Orders
- **URL:** `/api/orders/vendor-orders`
- **Method:** `GET`
- **Auth Required:** Yes (Vendor)

---

#### 21. Update Order Status (Vendor/Admin)
- **URL:** `/api/orders/:orderId/status`
- **Method:** `PUT`
- **Auth Required:** Yes (Vendor/Admin)

**Body (JSON):**
```json
{
  "status": "confirmed",
  "note": "Order confirmed by vendor"
}
```

**Valid Status Values:** `confirmed`, `packed`, `shipped`, `delivered`

---

#### 22. Get All Orders (Admin)
- **URL:** `/api/orders`
- **Method:** `GET`
- **Auth Required:** Yes (Admin)

---

#### 23. Get Single Order
- **URL:** `/api/orders/:orderId`
- **Method:** `GET`
- **Auth Required:** Yes (Owner/Admin)

---

### STOCK LOG APIs

#### 24. Get My Products Stock Logs (Vendor)
- **URL:** `/api/stock-logs/my-products`
- **Method:** `GET`
- **Auth Required:** Yes (Vendor)

---

#### 25. Get Product Stock Logs
- **URL:** `/api/stock-logs/product/:productId`
- **Method:** `GET`
- **Auth Required:** Yes (Vendor/Admin)

---

#### 26. Get All Stock Logs (Admin)
- **URL:** `/api/stock-logs`
- **Method:** `GET`
- **Auth Required:** Yes (Admin)

---

#### 27. Admin Adjust Stock
- **URL:** `/api/stock-logs/adjust`
- **Method:** `POST`
- **Auth Required:** Yes (Admin)

**Body (JSON):**
```json
{
  "productId": "PRODUCT_ID_HERE",
  "newStock": 100,
  "note": "Stock adjustment by admin"
}
```

---

### ADMIN DASHBOARD APIs

#### 28. Get Dashboard Stats
- **URL:** `/api/admin/dashboard`
- **Method:** `GET`
- **Auth Required:** Yes (Admin)

---

#### 29. Get Top Vendors
- **URL:** `/api/admin/top-vendors`
- **Method:** `GET`
- **Auth Required:** Yes (Admin)

---

#### 30. Get Top Products
- **URL:** `/api/admin/top-products`
- **Method:** `GET`
- **Auth Required:** Yes (Admin)

---

#### 31. Get Revenue Report
- **URL:** `/api/admin/revenue-report?groupBy=day`
- **Method:** `GET`
- **Auth Required:** Yes (Admin)

**Query Parameters:**
```
?groupBy=day (or week, month)
?startDate=2024-01-01&endDate=2024-12-31
```

---

#### 32. Get Recent Activities
- **URL:** `/api/admin/recent-activities`
- **Method:** `GET`
- **Auth Required:** Yes (Admin)

---

### HEALTH CHECK

#### 33. API Health
- **URL:** `/api/health`
- **Method:** `GET`
- **Auth Required:** No

---

## 6. TEST CREDENTIALS

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@futuremart.com | Admin@123 |
| Vendor (Approved) | vendor1@futuremart.com | Vendor@123 |
| Vendor (Approved) | vendor2@futuremart.com | Vendor@123 |
| Vendor (Pending) | vendor3@futuremart.com | Vendor@123 |
| Customer | john@customer.com | Customer@123 |
| Customer | jane@customer.com | Customer@123 |

---

## 7. SECURITY FEATURES

| Feature | Implementation |
|---------|----------------|
| Password Hashing | bcrypt with salt rounds |
| Authentication | JWT tokens (7-day expiry) |
| Rate Limiting | 5 login attempts per 15 minutes |
| Input Validation | express-validator |
| Security Headers | Helmet.js |
| CORS | Enabled for cross-origin requests |

---

## 8. PROJECT ARCHITECTURE

```
┌─────────────────────────────────────────────────────────┐
│                      CLIENT                              │
│              (Postman / Frontend App)                    │
└─────────────────────────┬───────────────────────────────┘
                          │ HTTP Requests
                          ▼
┌─────────────────────────────────────────────────────────┐
│                   EXPRESS SERVER                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │   Routes    │→ │ Middleware  │→ │ Controllers │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
│         │                │                │             │
│         ▼                ▼                ▼             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │ Validators  │  │    Auth     │  │   Models    │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
└─────────────────────────┬───────────────────────────────┘
                          │ Mongoose ODM
                          ▼
┌─────────────────────────────────────────────────────────┐
│                     MONGODB                              │
│    Users │ Products │ Orders │ StockLogs                │
└─────────────────────────────────────────────────────────┘
```

---

## 9. PROJECT STRUCTURE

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
├── package.json
└── README.md
```

---

## 10. HOW TO RUN

### For macOS / Linux

```bash
# 1. Start MongoDB
brew services start mongodb-community

# 2. Navigate to project
cd futuremart-backend

# 3. Install dependencies
npm install

# 4. Seed database
npm run seed

# 5. Start server
npm run dev
```

### For Windows

**Step 1: Install MongoDB**
- Download MongoDB Community Server from: https://www.mongodb.com/try/download/community
- Run the installer and select "Complete" installation
- Check "Install MongoDB as a Service" during setup
- MongoDB will start automatically as a Windows service

**Step 2: Verify MongoDB is Running**
```cmd
# Open Command Prompt and run:
mongosh
# If it connects, MongoDB is running
```

**Step 3: Navigate to Project**
```cmd
cd C:\path\to\futuremart-backend
```

**Step 4: Install Dependencies**
```cmd
npm install
```

**Step 5: Seed Database**
```cmd
npm run seed
```

**Step 6: Start Server**
```cmd
npm run dev
```

**Alternative: Start MongoDB Manually on Windows**
```cmd
# If MongoDB is not running as a service:
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" --dbpath="C:\data\db"
```

**Note:** Make sure Node.js is installed on Windows. Download from: https://nodejs.org/

---

## 11. FUTURE ENHANCEMENTS

- Payment gateway integration (Razorpay/Stripe)
- Email notifications
- Image upload for products
- Real-time order tracking
- Mobile app API optimization
- Caching with Redis

---

## 12. CONCLUSION

FutureMart is a comprehensive multi-vendor e-commerce backend solution that demonstrates:
- Clean code architecture
- RESTful API design
- Secure authentication practices
- Database transaction handling
- Role-based access control
- Scalable project structure

This project showcases proficiency in Node.js, Express.js, MongoDB, and modern backend development practices.

---

**Project Repository:** futuremart-backend

**Developer:** Rajat Mittal

**Date:** March 2026
