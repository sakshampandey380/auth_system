# 🔐 Backend Authentication & Authorization System

A complete backend system implementing **authentication and role-based access control (RBAC)** from scratch using Node.js, Express, MySQL, JWT, and bcrypt.

This project demonstrates how secure backend systems are designed without relying on built-in authentication frameworks or external providers.

---

## 📌 Project Overview

This application is built with a layered architecture and includes:

* User registration and login
* JWT-based authentication
* Soft-delete account deactivation
* Dynamic role-based access control (RBAC) from MySQL tables
* Admin permission management APIs
* Mock in-memory products and orders APIs with ownership rules
* Static frontend (HTML, CSS, JS) served by Express for demo purposes

❗ No Passport.js, Auth0, Firebase Auth, or any external authentication libraries are used.

---

## ⚙️ Tech Stack

* **Runtime:** Node.js
* **Framework:** Express.js
* **Database:** MySQL (`mysql2/promise`)
* **Authentication:** JSON Web Tokens (`jsonwebtoken`)
* **Password Hashing:** bcrypt
* **Environment Config:** dotenv
* **Frontend Demo:** Static HTML, CSS, JavaScript

---

## 🧠 Core Concepts Implemented

* Custom authentication system
* JWT-based session management
* Role-Based Access Control (RBAC)
* Ownership-based access control (Own vs All)
* Middleware-driven request validation
* Soft deletion (`is_active`)
* Database-driven permissions (no hardcoding)

---

## 📁 Project Structure

```text
auth_system/
├── database/
│   ├── schema.sql
│   └── seed.sql
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── utils/
├── .env
├── package.json
├── README.md
└── server.js
```

---

## 🚀 Getting Started

### 1. Install dependencies

```bash
npm install
```

---

### 2. Configure environment variables

Create a `.env` file:

```env
PORT=3000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=auth_system

JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=1h

BCRYPT_SALT_ROUNDS=10
```

---

### 3. Setup database

Run:

```sql
CREATE DATABASE auth_system;
```

Then execute:

```sql
SOURCE database/schema.sql;
SOURCE database/seed.sql;
```

Or import via phpMyAdmin.

---

### 4. Start the server

```bash
npm run dev
```

or

```bash
npm start
```

---

### 5. Open application

```text
http://localhost:3000
```

---

### 6. Run automated tests (optional)

```bash
npm run test:e2e
```

---

## 🗄️ Database Design

### Tables

* `users`
* `roles`
* `business_elements`
* `access_roles_rules`

### Relationships

* `roles.id → users.role_id`
* `roles.id → access_roles_rules.role_id`
* `business_elements.id → access_roles_rules.element_id`

---

## 🔐 Authentication Flow

1. User registers via `/register`
2. Password is hashed using bcrypt
3. User logs in via `/login`
4. JWT token is generated
5. Token is sent in headers:

```text
Authorization: Bearer <token>
```

6. Middleware verifies token
7. User data is attached to request:

```json
{
  "userId": 1,
  "roleId": 2
}
```

---

## 🔑 Authorization (RBAC)

Permissions are dynamically fetched from database.

### Permission Types

* read / read_all
* create
* update / update_all
* delete / delete_all

---

## 🔄 Permission Flow

1. Middleware reads `roleId`
2. Finds resource in `business_elements`
3. Fetches permissions from `access_roles_rules`
4. Maps action → permission column
5. Allows or blocks request

---

## 👤 Ownership Logic

* If `*_all_permission = true` → full access
* Otherwise → only user's own data

Example:

* User → can update own product
* Admin → can update all products

---

## 📡 API Endpoints

### 🔹 Authentication

* `POST /register`
* `POST /login`
* `POST /logout`

---

### 🔹 User

* `GET /profile`
* `PUT /profile`
* `DELETE /account`

---

### 🔹 Products

* `GET /products`
* `POST /products`
* `PUT /products/:id`
* `DELETE /products/:id`

---

### 🔹 Orders

* `GET /orders`
* `POST /orders`

---

### 🔹 Admin

* `GET /admin/permissions`
* `PUT /admin/permissions`

---

## ⚠️ Error Handling

| Code | Meaning          |
| ---- | ---------------- |
| 400  | Validation error |
| 401  | Unauthorized     |
| 403  | Forbidden        |
| 404  | Not found        |
| 500  | Server error     |

---

## 🔒 Security Practices

* Password hashing using bcrypt
* JWT authentication
* Token validation middleware
* Soft delete users
* Parameterized SQL queries
* No sensitive data exposure
* In-memory token blacklist (demo)

---

## 🧪 Testing the API

Use:

* Postman
* Thunder Client

Steps:

1. Register
2. Login → get token
3. Add token to headers
4. Access protected APIs

---

## 📈 Design Decisions

* Node.js chosen for full control over auth logic
* MySQL for structured relational RBAC system
* Modular architecture for scalability
* Middleware-based security

---

## ❗ Constraints Followed

* No built-in authentication systems
* No external auth providers
* No plain text passwords
* No hardcoded permissions

---

## 🌱 Seed Data

* Roles:

  * admin
  * user

* Business elements:

  * products
  * orders

* Permissions:

  * Admin → full access
  * User → limited access

---

## 👨‍💻 Author

**Saksham**

This project was developed as part of a backend assignment to demonstrate practical understanding of authentication, authorization, JWT, and secure API design.

---

## 📬 Final Note

This project reflects real-world backend practices including:

* Security
* Scalability
* Clean architecture
* Dynamic permission handling

Feedback and suggestions are welcome.
