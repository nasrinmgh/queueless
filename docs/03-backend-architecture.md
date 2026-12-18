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
- Authentication and role authorization middleware for protected profile routes.

### 10.1 Public Business List

**Endpoint:** `GET /api/businesses`

**Access:** Public.

Returns a list of registered businesses.

The response includes:

- `id`
- `name`
- `service_category`
- `address`
- `description`
- `working_hours`

Password hashes and other sensitive account information are not exposed.

### 10.2 Business Registration

**Endpoint:** `POST /api/businesses`

**Access:** Public.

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

**Access:** Public.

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

### 10.4 Business Profile Routes

The business profile routes allow authenticated businesses to retrieve and update their profile information.

Both endpoints require:

- `authMiddleware`
- `authorizeRole("business")`

#### Get Business Profile

**Endpoint:** `GET /api/businesses/profile`

**Access:** Authenticated businesses only.

Returns the profile of the currently logged-in business.

The business ID is obtained from the verified JWT token (`req.user.id`).

The response includes:

- `id`
- `name`
- `email`
- `phone`
- `working_hours`
- `service_category`
- `address`
- `description`

**Possible responses:**

| Condition                            | HTTP Status |
| ------------------------------------ | ----------: |
| Profile retrieved successfully       |         200 |
| Missing or invalid token             |         401 |
| User does not have the business role |         403 |
| Business not found                   |         404 |
| Unexpected server error              |         500 |

#### Update Business Profile

**Endpoint:** `PUT /api/businesses/profile`

**Access:** Authenticated businesses only.

Allows the logged-in business to update its profile information.

The accepted fields are:

- `name`
- `phone`
- `working_hours`
- `service_category`
- `address`
- `description`

The business ID is obtained from the verified JWT token (`req.user.id`).

**Possible responses:**

| Condition                            | HTTP Status |
| ------------------------------------ | ----------: |
| Profile updated successfully         |         200 |
| Missing or invalid token             |         401 |
| User does not have the business role |         403 |
| Business not found                   |         404 |
| Unexpected server error              |         500 |

### 10.5 Business Route Security

Business routes have different access requirements:

| Endpoint                      | Access                 |
| ----------------------------- | ---------------------- |
| `GET /api/businesses`         | Public                 |
| `POST /api/businesses`        | Public                 |
| `POST /api/businesses/login`  | Public                 |
| `GET /api/businesses/profile` | Authenticated business |
| `PUT /api/businesses/profile` | Authenticated business |

The profile endpoints use `authMiddleware` to verify the JWT and `authorizeRole("business")` to restrict access to business accounts.

The registration endpoint stores only the hashed password, never the original password.

The login endpoint does not return the stored password hash.

## 11. Customer Routes — customerRoutes.js

This file handles customer registration and login.

### 11.1 Register Customer

**Endpoint:** `POST /api/customers`

**Access:** Public.

Process:

1. Extracts `name`, `email`, and `password` from the request body.
2. Validates required fields and their data types.
3. Trims the name and normalizes the email to lowercase.
4. Validates the email format.
5. Validates the password length (minimum 8 characters and maximum 72 bytes).
6. Hashes the password using `bcrypt.hash(password, 10)`.
7. Inserts the customer information into the `customer` table.
8. Returns the customer's `id`, `name`, `email`, and `createdAt`, without exposing the password or its hash.

### 11.2 Customer Login

**Endpoint:** `POST /api/customers/login`

**Access:** Public.

Process:

1. Extracts the email and password from the request body.
2. Validates the input fields.
3. Normalizes and validates the email.
4. Retrieves the customer record from the database using the email address.
5. Compares the submitted password with the stored password hash using `bcrypt.compare()`.
6. If the credentials are valid, generates a JWT containing the customer's `id` and `role`.
7. Returns the token and customer information to the frontend.

The JWT expires after **1 hour**.

**JWT Payload:**

```js
{
  id: customer.id,
  role: "customer"
}
```

**HTTP Status Codes**

| Status | Description                      |
| ------ | -------------------------------- |
| 200    | Login successful                 |
| 201    | Customer registered successfully |
| 400    | Invalid input                    |
| 401    | Invalid email or password        |
| 409    | Email already registered         |
| 500    | Internal server error            |

**Database Note:**

The customer table uses quoted camelCase column names such as `"passwordHash"` and `"createdAt"`. These identifiers must be wrapped in double quotes in PostgreSQL queries to preserve their capitalization.

## 12. Appointment Routes — appointmentRoutes.js

This file handles appointment requests for customers and businesses.

It includes routes for:

- Creating appointment requests
- Retrieving customer requests
- Retrieving business requests
- Updating request statuses
- Cancelling requests

The routes use `authMiddleware` to verify JWT tokens and `authorizeRole` to restrict access based on user roles.

### 12.1 Create Appointment Request

**Endpoint:** `POST /api/appointments`

**Access:** Authenticated customers only.

The customer submits:

- `business_id`
- `service_type`
- `description` (optional)
- `preferred_date_from`
- `preferred_date_to`

The `customer_id` is taken from the verified JWT token (`req.user.id`), not from the request body.

The route validates the required fields and dates:

- Required fields must be provided.
- The preferred start date cannot be in the past.
- The end date cannot be earlier than the start date.

A new request is inserted into `appointment_requests`. Its initial status is `pending`, using the database default.

**Possible responses:**

- `201` – Request created successfully.
- `400` – Invalid input or business ID.
- `401` – Missing or invalid token.
- `403` – User does not have the customer role.
- `500` – Server error.

### 12.2 Get Customer Requests

**Endpoint:** `GET /api/appointments/my-requests`

**Access:** Authenticated customers only.

The route retrieves all requests belonging to the logged-in customer.

It joins the `businesses` table to include:

- Business name
- Business address

Requests are ordered by `created_at` in descending order (newest first).

The customer ID comes from `req.user.id`.

**Possible responses:**

- `200` – Requests retrieved successfully.
- `401` – Missing or invalid token.
- `403` – User does not have the customer role.
- `500` – Server error.

### 12.3 Get Business Requests

**Endpoint:** `GET /api/appointments/business-requests`

**Access:** Authenticated businesses only.

The route retrieves appointment requests belonging to the logged-in business.

It joins the `customer` table to include customer information, such as the customer's name.

An optional `status` query parameter can filter the results.

Supported statuses:

- `pending`
- `confirmed`
- `waitlisted`
- `rejected`
- `cancelled`

If an unsupported status is provided, the route returns `400`.

Requests are ordered by `created_at` in descending order.

The business ID comes from `req.user.id`.

**Possible responses:**

- `200` – Requests retrieved successfully.
- `400` – Invalid status.
- `401` – Missing or invalid token.
- `403` – User does not have the business role.
- `500` – Server error.

### 12.4 Update Appointment Status

**Endpoint:** `PUT /api/appointments/:id/status`

**Access:** Authenticated businesses only.

The route updates the status of an appointment request belonging to the logged-in business.

The request ID is provided through the URL parameter (`:id`).

The request body contains:

- `status` – The new status.
- `appointment_at` – Required when the new status is `confirmed`.

Supported statuses:

- `pending`
- `confirmed`
- `waitlisted`
- `rejected`
- `cancelled`

The route validates the request ID and the new status.

When the new status is `confirmed`, a valid `appointment_at` value must be provided.

The database update checks:

- The request ID matches.
- The request belongs to the logged-in business.
- The current status is not `cancelled`.

**Important:** A cancelled request cannot be reopened or changed to another status.

If the update affects no rows, the route returns `404`.

**Possible responses:**

- `200` – Status updated successfully.
- `400` – Invalid request ID, status, or appointment date.
- `401` – Missing or invalid token.
- `403` – User does not have the business role.
- `404` – Appointment request not found or cannot be updated.
- `500` – Server error.

### 12.5 Cancel Appointment Request

**Endpoint:** `PUT /api/appointments/:id/cancel`

**Access:** Authenticated customers only.

The route allows a customer to cancel their own appointment request.

The request ID is provided through the URL parameter (`:id`).

Before executing the database query, the route converts the ID to a number and validates that it is a positive integer.

If the ID is invalid, the route returns `400` with an `Invalid appointment ID` error.

A request can only be cancelled if:

- It belongs to the logged-in customer.
- Its current status is `pending`, `confirmed`, or `waitlisted`.

The route updates:

- `status` to `cancelled`
- `updated_at` to the current timestamp

If no matching request can be cancelled, the route returns `404`.

**Possible responses:**

- `200` – Request cancelled successfully.
- `400` – Invalid appointment ID.
- `401` – Missing or invalid token.
- `403` – User does not have the customer role.
- `404` – Request not found or cannot be cancelled.
- `500` – Server error.

### 12.6 Authentication and Ownership Checks

The appointment routes use authentication, role authorization, and ownership checks.

- `authMiddleware` verifies the JWT token and sets `req.user`.
- `authorizeRole("customer")` restricts customer routes.
- `authorizeRole("business")` restricts business routes.
- Customer IDs and business IDs are taken from the verified token.
- Database queries check ownership to prevent users from accessing or modifying requests belonging to other users.

This ensures that customers can manage only their own requests and businesses can manage only requests associated with their business.
