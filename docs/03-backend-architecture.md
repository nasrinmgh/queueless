# 03 — Backend Architecture

## 1. Overview

QueueLess uses **Node.js**, **Express.js**, and **PostgreSQL** to handle its backend operations.

The backend is organized into separate files for application configuration, server startup, database connection, middleware, and API routes.

## 2. Project Structure

```text
src/
├── app.js
├── server.js
├── config/
│   └── db.js
├── middleware/
│   ├── authMiddleware.js
│   └── authorizeRole.js
└── routes/
    ├── appointmentRoutes.js
    ├── businessRoutes.js
    └── customerRoutes.js
```

## 3. Application Configuration — app.js

The `app.js` file creates and configures the Express application.

Its responsibilities include:

- Creating the Express application.
- Enabling CORS with `cors()`.
- Enabling JSON request-body parsing with `express.json()`.
- Importing and registering the API route modules.
- Defining the basic `GET /api` endpoint.
- Exporting the configured Express application.

### API Route Mounting

| Route module        | Base path           |
| ------------------- | ------------------- |
| `businessRoutes`    | `/api/businesses`   |
| `appointmentRoutes` | `/api/appointments` |
| `customerRoutes`    | `/api/customers`    |

For example, if `businessRoutes.js` defines a `POST /login` route, its full endpoint becomes:

`POST /api/businesses/login`

## 4. Server Startup — server.js

The `server.js` file is the entry point responsible for starting the backend server.

Its responsibilities include:

- Loading environment variables using `dotenv`.
- Importing the configured Express application.
- Importing the PostgreSQL connection pool.
- Starting the HTTP server using `app.listen()`.
- Checking the database connection when the server starts.

The server uses the `PORT` environment variable. If it is not defined, the default port is `3001`.

### Database Connection Check

When the server starts, it executes:

```sql
SELECT NOW();
```

This query checks whether PostgreSQL is reachable and returns the current database time.

**Note:** This is a startup connection check, not continuous database monitoring.

## 5. Database Connection — config/db.js

The `db.js` file creates a PostgreSQL connection pool using the `pg` package.

It reads the database configuration from environment variables:

| Environment variable | Purpose           |
| -------------------- | ----------------- |
| `DB_USER`            | Database username |
| `DB_HOST`            | Database host     |
| `DB_NAME`            | Database name     |
| `DB_PASSWORD`        | Database password |
| `DB_PORT`            | Database port     |

The pool is exported using `module.exports` so other backend files can execute database queries through it.

## 6. Environment Variables

The backend uses `dotenv` to load environment variables from the `.env` file into `process.env`.

`dotenv` must be initialized before importing modules that read environment variables during their initialization.

For this reason, it is loaded at the beginning of `server.js`.

**Security note:** The `.env` file contains configuration and sensitive credentials. It should not be committed to the public Git repository.

## 7. Request Flow

At a high level, the backend is structured as follows:

```text
Incoming HTTP Request
        |
        v
Express Application (app.js)
        |
        v
API Route
        |
        v
Middleware (when required)
        |
        v
Route Handler
        |
        v
PostgreSQL Connection Pool
```

## 8. Authentication Middleware — authMiddleware.js

The `authMiddleware.js` file is responsible for authenticating incoming requests using JSON Web Tokens (JWT).

It protects API endpoints by checking whether the client provides a valid access token.

### Authentication Process

1. Reads the `Authorization` header from the incoming request.
2. Checks whether the header exists and follows the `Bearer <token>` format.
3. Extracts the JWT from the header.
4. Verifies the token using `JWT_SECRET`.
5. Attaches the decoded token payload to `req.user`.
6. Calls `next()` to allow the request to continue.

### Authorization Header Format

Protected requests must include:

```http
Authorization: Bearer <token>
```

### Error Handling

| Condition                                             | HTTP Status |
| ----------------------------------------------------- | ----------: |
| Missing or incorrectly formatted Authorization header |         401 |
| Invalid or expired JWT                                |         401 |
| Unexpected server error                               |         500 |

### Accessing Authenticated User Information

After successful verification, the decoded JWT payload is stored in `req.user`.

For example:

```js
{
  id: 15,
  role: "customer"
}
```

Other middleware and route handlers can access `req.user.id` and `req.user.role`.

## 9. Role Authorization Middleware — authorizeRole.js

The `authorizeRole.js` file controls access to protected routes based on the authenticated user's role.

It uses a higher-order function (middleware factory) that accepts an expected role and returns an Express middleware function.

### How It Works

1. Receives the required role as an argument.
2. Returns a middleware function.
3. Compares `req.user.role` with the required role.
4. Returns HTTP `403 Forbidden` if the roles do not match.
5. Calls `next()` if the user has the required role.

### Example Usage

```js
router.get(
  "/business-requests",
  authMiddleware,
  authorizeRole("business"),
  getBusinessRequests,
);
```

### Authentication vs. Authorization

| Middleware       | Responsibility                                               |
| ---------------- | ------------------------------------------------------------ |
| `authMiddleware` | Verifies the JWT and identifies the user.                    |
| `authorizeRole`  | Checks whether the user's role is allowed to access a route. |

**Important:** Role authorization does not verify resource ownership. Ownership must be checked separately when accessing user-specific resources.

## 10. Business Routes — businessRoutes.js

The `businessRoutes.js` file handles business-related API operations.

It uses:

- `pg` connection pool for database queries.
- `bcrypt` for password hashing and comparison.
- `jsonwebtoken` for creating JWTs.

### 10.1 Public Business List

**Endpoint:** `GET /api/businesses`

Returns the registered businesses with their `id` and `name`.

Only these two fields are selected from the database. Password hashes and other sensitive information are not exposed.

### 10.2 Business Registration

**Endpoint:** `POST /api/businesses`

Accepts the following information:

- `name`
- `email`
- `password`

#### Registration Process

1. Validates that all required fields are provided.
2. Checks the name and email data types.
3. Trims the business name and normalizes the email to lowercase.
4. Validates the email format.
5. Checks the password length (minimum 8 characters and maximum 72 bytes).
6. Hashes the password using `bcrypt.hash()` with 10 salt rounds.
7. Inserts the business into the `businesses` table.
8. Returns the newly created business information.

The database query uses parameterized values (`$1`, `$2`, `$3`) to avoid SQL injection.

The `RETURNING` clause retrieves the newly created record without requiring a separate SELECT query.

#### Registration Responses

| Condition                     | HTTP Status |
| ----------------------------- | ----------: |
| Missing or invalid input      |         400 |
| Business successfully created |         201 |
| Email already registered      |         409 |
| Unexpected server error       |         500 |

### 10.3 Business Login

**Endpoint:** `POST /api/businesses/login`

Accepts:

- `email`
- `password`

#### Login Process

1. Validates the email and password.
2. Normalizes the email.
3. Searches for the business using its email.
4. Compares the provided password with the stored password hash using `bcrypt.compare()`.
5. Creates a JWT using `jwt.sign()` if the credentials are valid.
6. Returns the token and business information.

#### JWT Payload

The generated token contains:

```js
{
  id: businessOwner.id,
  role: "business"
}
```

The token expires after one hour (`expiresIn: "1h"`).

#### Login Response

A successful login returns:

- `token`: the JWT used for authenticated requests.
- `user`: the business ID, name, email, and role.

#### Login Responses

| Condition                   | HTTP Status |
| --------------------------- | ----------: |
| Missing or invalid input    |         400 |
| Incorrect email or password |         401 |
| Successful login            |         200 |
| Unexpected server error     |         500 |

The same error message is returned for an unknown email and an incorrect password to avoid unnecessarily revealing whether an account exists.

### 10.4 Business Route Security

The three endpoints currently implemented in `businessRoutes.js` are public and do not use `authMiddleware` or `authorizeRole`.

The registration endpoint stores only the hashed password, never the original password.

The login endpoint does not return the stored password hash.

## 11. Pending Documentation

The following parts still need to be examined and documented:

- Customer routes
- Appointment routes
- Actual middleware usage across protected endpoints
- Resource ownership checks
- Detailed API request and response examples
