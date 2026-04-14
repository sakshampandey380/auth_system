# Auth System

## Project Overview

This project is a complete authentication and authorization backend built with Node.js, Express.js, MySQL, JWT, and bcrypt only. It includes:

- User registration and login
- JWT-based protected routes
- Soft-delete account deactivation
- Dynamic role-based access control from MySQL tables
- Admin permission management APIs
- Mock in-memory products and orders APIs with ownership rules
- A polished static frontend served by Express for demo use

No Passport.js, Auth0, Firebase Auth, NextAuth, or external auth providers are used.

## Tech Stack

- Runtime: Node.js
- Framework: Express.js
- Database: MySQL with `mysql2/promise`
- Authentication: `jsonwebtoken`
- Password Hashing: `bcrypt`
- Configuration: `dotenv`
- Frontend demo: static HTML, CSS, and vanilla JavaScript served by Express

## Project Structure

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

## Setup Instructions

1. Install dependencies:

```bash
npm install
```

2. Configure `.env`:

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

3. Create the database schema:

```sql
SOURCE database/schema.sql;
SOURCE database/seed.sql;
```

Or import both SQL files through phpMyAdmin.

4. Start the server:

```bash
npm run dev
```

Or:

```bash
npm start
```

5. Open the UI:

```text
http://localhost:3000
```

6. Run the end-to-end verification harness anytime:

```bash
npm run test:e2e
```

This script boots the Express app on a temporary local port, seeds the required admin/test records, and verifies the auth, RBAC, products, orders, logout, and deactivation flows automatically.

## Environment Variables

| Variable | Description |
| --- | --- |
| `PORT` | Express server port |
| `DB_HOST` | MySQL host |
| `DB_USER` | MySQL username |
| `DB_PASSWORD` | MySQL password |
| `DB_NAME` | MySQL database name |
| `JWT_SECRET` | Secret used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | JWT expiry string, for example `1h` |
| `BCRYPT_SALT_ROUNDS` | bcrypt cost factor |

## Database Table Relationships

### `roles`

Stores application roles such as `admin` and `user`.

### `business_elements`

Stores protected resource names such as `products` and `orders`.

### `users`

- Each user belongs to one role through `role_id`
- Passwords are stored only as bcrypt hashes
- `is_active` controls soft delete and login eligibility

### `access_roles_rules`

- Links one `role_id` to one `element_id`
- Stores dynamic permission flags:
  - `read_permission`
  - `read_all_permission`
  - `create_permission`
  - `update_permission`
  - `update_all_permission`
  - `delete_permission`
  - `delete_all_permission`
- Unique key on `(role_id, element_id)` enables upsert behavior

Relationship summary:

- `roles.id -> users.role_id`
- `roles.id -> access_roles_rules.role_id`
- `business_elements.id -> access_roles_rules.element_id`

## Authentication Flow

1. A user sends `POST /register` with profile and password fields.
2. The server validates required fields, email format, and password confirmation.
3. The password is hashed with bcrypt before storage.
4. A default `user` role is assigned from the `roles` table.
5. The user sends `POST /login`.
6. The server validates credentials and checks `is_active = true`.
7. On success, a JWT is issued with payload:

```json
{
  "userId": 1,
  "roleId": 2
}
```

8. The client sends `Authorization: Bearer <token>` on protected routes.
9. The `authenticate` middleware verifies the token with `JWT_SECRET`, blocks blacklisted tokens, and attaches:

```json
{
  "userId": 1,
  "roleId": 2
}
```

10. Protected controllers use `req.user.userId` and `req.user.roleId`.

## RBAC Authorization Logic

Permissions are not hardcoded in middleware. Every protected resource check is resolved dynamically from MySQL.

### `checkPermission(resource, action)`

Example:

```js
router.get('/products', authenticate, checkPermission('products', 'read'), controller);
```

Flow:

1. Read `roleId` from `req.user`
2. Find the business element by resource name in `business_elements`
3. Query `access_roles_rules` for the matching `role_id` and `element_id`
4. Map action to column:
   - `read -> read_permission`
   - `read_all -> read_all_permission`
   - `create -> create_permission`
   - `update -> update_permission`
   - `update_all -> update_all_permission`
   - `delete -> delete_permission`
   - `delete_all -> delete_all_permission`
5. If allowed, continue
6. If denied, return `403 { "error": "Forbidden: insufficient permissions" }`

The middleware also attaches the fetched permission row to `req.permissionRule`, so services can apply ownership logic such as `read_all_permission` or `update_all_permission`.

## Dynamic Permission Checks

Permission decisions are made in two stages:

1. Route-level access:
   - `checkPermission('products', 'read')`
   - `checkPermission('products', 'create')`
   - `checkPermission('orders', 'read')`

2. Ownership-level access:
   - If `read_all_permission = true`, return all data
   - Otherwise return only records where `owner_id = req.user.userId`
   - If `update_all_permission = true`, allow edits for any owner
   - Otherwise allow only owned records

This keeps permission policy database-driven while still supporting per-user ownership rules in business APIs.

## API Endpoint Reference

### POST `/register`

- Auth required: No
- Permission required: None

Request body:

```json
{
  "first_name": "Ava",
  "last_name": "Sharma",
  "email": "ava@example.com",
  "password": "SecurePass123",
  "confirm_password": "SecurePass123"
}
```

Success response:

```json
{
  "message": "User registered successfully"
}
```

Error response:

```json
{
  "error": "Validation error",
  "details": ["Email format is invalid"]
}
```

### POST `/login`

- Auth required: No
- Permission required: None

Request body:

```json
{
  "email": "ava@example.com",
  "password": "SecurePass123"
}
```

Success response:

```json
{
  "token": "jwt-token-here",
  "user": {
    "id": 1,
    "first_name": "Ava",
    "last_name": "Sharma",
    "email": "ava@example.com",
    "is_active": 1,
    "role_id": 2,
    "created_at": "2026-04-13T15:00:00.000Z",
    "updated_at": "2026-04-13T15:00:00.000Z"
  }
}
```

Error response:

```json
{
  "error": "Invalid credentials"
}
```

### POST `/logout`

- Auth required: No
- Permission required: None

Success response:

```json
{
  "message": "Logged out successfully"
}
```

### GET `/profile`

- Auth required: Yes
- Permission required: Authenticated user

Success response:

```json
{
  "id": 1,
  "first_name": "Ava",
  "last_name": "Sharma",
  "email": "ava@example.com",
  "is_active": 1,
  "role_id": 2,
  "created_at": "2026-04-13T15:00:00.000Z",
  "updated_at": "2026-04-13T15:00:00.000Z"
}
```

### PUT `/profile`

- Auth required: Yes
- Permission required: Authenticated user

Request body:

```json
{
  "first_name": "Ava",
  "last_name": "Mehta",
  "email": "ava.mehta@example.com"
}
```

Success response:

```json
{
  "id": 1,
  "first_name": "Ava",
  "last_name": "Mehta",
  "email": "ava.mehta@example.com",
  "is_active": 1,
  "role_id": 2,
  "created_at": "2026-04-13T15:00:00.000Z",
  "updated_at": "2026-04-13T15:10:00.000Z"
}
```

### DELETE `/account`

- Auth required: Yes
- Permission required: Authenticated user

Success response:

```json
{
  "message": "Account deactivated successfully"
}
```

### GET `/products`

- Auth required: Yes
- Permission required: `products.read_permission`

Success response:

```json
[
  {
    "id": 1,
    "name": "Headphones",
    "price": 2499,
    "description": "Wireless model",
    "owner_id": 1,
    "created_at": "2026-04-13T16:00:00.000Z",
    "updated_at": "2026-04-13T16:00:00.000Z"
  }
]
```

### POST `/products`

- Auth required: Yes
- Permission required: `products.create_permission`

Request body:

```json
{
  "name": "Headphones",
  "price": 2499,
  "description": "Wireless model"
}
```

Success response:

```json
{
  "id": 1,
  "name": "Headphones",
  "price": 2499,
  "description": "Wireless model",
  "owner_id": 1,
  "created_at": "2026-04-13T16:00:00.000Z",
  "updated_at": "2026-04-13T16:00:00.000Z"
}
```

### PUT `/products/:id`

- Auth required: Yes
- Permission required: `products.update_permission`

Request body:

```json
{
  "name": "Headphones Pro",
  "price": 2999,
  "description": "Updated model"
}
```

Success response:

```json
{
  "id": 1,
  "name": "Headphones Pro",
  "price": 2999,
  "description": "Updated model",
  "owner_id": 1,
  "created_at": "2026-04-13T16:00:00.000Z",
  "updated_at": "2026-04-13T16:15:00.000Z"
}
```

### DELETE `/products/:id`

- Auth required: Yes
- Permission required: `products.delete_permission`

Success response:

```json
{
  "message": "Product deleted successfully"
}
```

### GET `/orders`

- Auth required: Yes
- Permission required: `orders.read_permission`

Success response:

```json
[
  {
    "id": 1,
    "product_id": 1,
    "quantity": 2,
    "owner_id": 1,
    "created_at": "2026-04-13T16:30:00.000Z"
  }
]
```

### POST `/orders`

- Auth required: Yes
- Permission required: `orders.create_permission`

Request body:

```json
{
  "product_id": 1,
  "quantity": 2
}
```

Success response:

```json
{
  "id": 1,
  "product_id": 1,
  "quantity": 2,
  "owner_id": 1,
  "created_at": "2026-04-13T16:30:00.000Z"
}
```

### GET `/admin/permissions`

- Auth required: Yes
- Permission required: Admin role

Success response:

```json
[
  {
    "id": 1,
    "role_id": 1,
    "element_id": 1,
    "read_permission": true,
    "read_all_permission": true,
    "create_permission": true,
    "update_permission": true,
    "update_all_permission": true,
    "delete_permission": true,
    "delete_all_permission": true,
    "role_name": "admin",
    "element_name": "products"
  }
]
```

### PUT `/admin/permissions`

- Auth required: Yes
- Permission required: Admin role

Request body:

```json
{
  "role_id": 2,
  "element_id": 2,
  "read_permission": true,
  "read_all_permission": false,
  "create_permission": true,
  "update_permission": false,
  "update_all_permission": false,
  "delete_permission": false,
  "delete_all_permission": false
}
```

Success response:

```json
{
  "id": 4,
  "role_id": 2,
  "element_id": 2,
  "read_permission": true,
  "read_all_permission": false,
  "create_permission": true,
  "update_permission": false,
  "update_all_permission": false,
  "delete_permission": false,
  "delete_all_permission": false,
  "role_name": "user",
  "element_name": "orders"
}
```

## Standard Error Responses

### 400

```json
{
  "error": "Validation error",
  "details": ["First name is required"]
}
```

### 401

```json
{
  "error": "Unauthorized"
}
```

### 403

```json
{
  "error": "Forbidden: insufficient permissions"
}
```

### 404

```json
{
  "error": "Resource not found"
}
```

### 500

```json
{
  "error": "Internal server error"
}
```

## Security Notes

- Passwords are hashed with bcrypt using `BCRYPT_SALT_ROUNDS`
- JWT secret is loaded only from `.env`
- Password fields are excluded from API responses
- Protected routes verify JWT on every request
- Users with `is_active = false` cannot log in
- Deactivated users are also blocked from protected routes
- All SQL uses parameterized queries
- Logout uses an in-memory blacklist only for demonstration
- For distributed production logout invalidation, use Redis or another shared store

## Seed Data Notes

The seed matches the structure shown in your screenshots:

- Roles:
  - `admin`
  - `user`
- Business elements:
  - `products`
  - `orders`
- Access rules:
  - Admin has full permissions on `products`
  - Admin has full permissions on `orders`
  - User has limited product permissions and no seeded order permissions

If you want regular users to access orders, add a row through `PUT /admin/permissions` or update `database/seed.sql`.
