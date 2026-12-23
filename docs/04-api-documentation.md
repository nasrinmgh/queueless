# 04. API Documentation

## 1. Overview

QueueLess uses a REST API built with Node.js, Express, and PostgreSQL.

**Base URL (local development):**

`http://localhost:3001/api`

### Authentication

Protected endpoints require a JWT token in the Authorization header:

`Authorization: Bearer <token>`

There are two user roles:
- `customer`
- `business`

Public endpoints do not require authentication.

---

## 2. Business Endpoints

### 2.1 Get All Businesses

**Method:** `GET`

**Endpoint:** `/businesses`

**Access:** Public

Returns a list of registered businesses.

**Response — 200 OK**

```json
[
  {
    "id": 1,
    "name": "Fahrradwerkstatt Nord",
    "service_category": "Bicycle Repair",
    "address": "Berlin",
    "description": "Bicycle repair services",
    "working_hours": "Monday-Friday"
  }
]
```

**Possible errors:**
- `500` – Server error.

### 2.2 Register a Business

**Method:** `POST`

**Endpoint:** `/businesses`

**Access:** Public

**Request Body**

```json
{
  "name": "Fahrradwerkstatt Nord",
  "email": "info@example.com",
  "password": "password123"
}
```

**Response — 201 Created**

```json
{
  "id": 1,
  "name": "Fahrradwerkstatt Nord",
  "email": "info@example.com",
  "created_at": "2026-12-18T10:00:00.000Z"
}
```

**Possible errors:**
- `400` – Missing or invalid input.
- `409` – Email already registered.
- `500` – Server error.

### 2.3 Business Login

**Method:** `POST`

**Endpoint:** `/businesses/login`

**Access:** Public

**Request Body**

```json
{
  "email": "info@example.com",
  "password": "password123"
}
```

**Response — 200 OK**

```json
{
  "token": "JWT_TOKEN",
  "user": {
    "id": 1,
    "name": "Fahrradwerkstatt Nord",
    "email": "info@example.com",
    "role": "business"
  }
}
```

**Possible errors:**
- `400` – Missing or invalid email or password.
- `401` – Invalid email or password.
- `500` – Server error.

### 2.4 Update Business Profile

**Method:** `PUT`

**Endpoint:** `/businesses/profile`

**Access:** Authenticated business

**Request Body**

```json
{
  "name": "Fahrradwerkstatt Nord",
  "phone": "+49 123456789",
  "working_hours": "Monday-Friday, 09:00-17:00",
  "service_category": "Bicycle Repair",
  "address": "Berlin, Germany",
  "description": "Professional bicycle repair services."
}
```

**Response — 200 OK**

Returns the updated business record.

**Possible errors:**
- `401` – Missing or invalid token.
- `403` – User does not have the business role.
- `404` – Business not found.
- `500` – Server error.

### 2.5 Get Business Profile

**Method:** `GET`

**Endpoint:** `/businesses/profile`

**Access:** Authenticated business

Returns the profile of the currently logged-in business.

**Response — 200 OK**

```json
{
  "id": 1,
  "name": "Fahrradwerkstatt Nord",
  "email": "info@example.com",
  "phone": "+49 123456789",
  "working_hours": "Monday-Friday, 09:00-17:00",
  "service_category": "Bicycle Repair",
  "address": "Berlin, Germany",
  "description": "Professional bicycle repair services."
}
```

**Possible errors:**
- `401` – Missing or invalid token.
- `403` – User does not have the business role.
- `404` – Business not found.
- `500` – Server error.

---

## 3. Customer Endpoints

### 3.1 Register a Customer

**Method:** `POST`

**Endpoint:** `/customers`

**Access:** Public

**Request Body**

```json
{
  "name": "Anna Müller",
  "email": "anna@example.com",
  "password": "password123"
}
```

**Response — 201 Created**

```json
{
  "id": 1,
  "name": "Anna Müller",
  "email": "anna@example.com",
  "createdAt": "2026-12-18T10:00:00.000Z"
}
```

**Possible errors:**
- `400` – Missing or invalid input.
- `409` – Email already registered.
- `500` – Server error.

### 3.2 Customer Login

**Method:** `POST`

**Endpoint:** `/customers/login`

**Access:** Public

**Request Body**

```json
{
  "email": "anna@example.com",
  "password": "password123"
}
```

**Response — 200 OK**

```json
{
  "token": "JWT_TOKEN",
  "user": {
    "id": 1,
    "name": "Anna Müller",
    "email": "anna@example.com",
    "role": "customer"
  }
}
```

**Possible errors:**
- `400` – Missing or invalid email or password.
- `401` – Invalid email or password.
- `500` – Server error.

---

## 4. Appointment Endpoints

### 4.1 Create an Appointment Request

**Method:** `POST`

**Endpoint:** `/appointments`

**Access:** Authenticated customer

**Request Body**

```json
{
  "business_id": 1,
  "service_type": "Bicycle Repair",
  "description": "The rear brake needs repair.",
  "preferred_date_from": "2027-01-15",
  "preferred_date_to": "2027-01-20"
}
```

The `description` field is optional.

The `customer_id` is obtained from the JWT token, not from the request body.

The initial status is `pending`, set by the database default.

**Response — 201 Created**

Returns the newly created appointment request.

**Possible errors:**
- `400` – Missing required fields, invalid date, date in the past, invalid date range, or invalid business ID.
- `401` – Missing or invalid token.
- `403` – User does not have the customer role.
- `500` – Server error.

### 4.2 Get Customer Requests

**Method:** `GET`

**Endpoint:** `/appointments/my-requests`

**Access:** Authenticated customer

Returns all appointment requests belonging to the logged-in customer.

The response also includes the business name and address.

Requests are ordered from newest to oldest.

**Response — 200 OK**

Returns an array of appointment request records.

**Possible errors:**
- `401` – Missing or invalid token.
- `403` – User does not have the customer role.
- `500` – Server error.

### 4.3 Get Business Requests

**Method:** `GET`

**Endpoint:** `/appointments/business-requests`

**Access:** Authenticated business

Returns all appointment requests belonging to the logged-in business.

An optional query parameter can filter requests by status.

**Example:**

`GET /appointments/business-requests?status=pending`

Supported statuses:
- `pending`
- `confirmed`
- `waitlisted`
- `rejected`
- `cancelled`

If no status is provided, all requests are returned.

The response includes the customer's name.

**Response — 200 OK**

Returns an array of appointment request records.

**Possible errors:**
- `400` – Invalid status.
- `401` – Missing or invalid token.
- `403` – User does not have the business role.
- `500` – Server error.

### 4.4 Update Appointment Status

**Method:** `PUT`

**Endpoint:** `/appointments/:id/status`

**Access:** Authenticated business

Updates the status of an appointment request belonging to the logged-in business.

The request ID is provided through the URL.

**Example:**

`PUT /appointments/12/status`

**Request Body**

```json
{
  "status": "confirmed",
  "appointment_at": "2027-01-15T10:00:00"
}
```

The `appointment_at` field is required when the new status is `confirmed`.

Supported statuses:
- `pending`
- `confirmed`
- `waitlisted`
- `rejected`
- `cancelled`

When the status is changed to something other than `confirmed`, `appointment_at` is set to `NULL`.

A cancelled request cannot be updated again.

**Response — 200 OK**

Returns the updated appointment request.

**Possible errors:**
- `400` – Invalid appointment ID, invalid status, or missing/invalid appointment date.
- `401` – Missing or invalid token.
- `403` – User does not have the business role.
- `404` – Appointment request not found or cannot be updated.
- `500` – Server error.

### 4.5 Cancel Appointment Request

**Method:** `PUT`

**Endpoint:** `/appointments/:id/cancel`

**Access:** Authenticated customer

Allows a customer to cancel their own appointment request.

**Example:**

`PUT /appointments/12/cancel`

No request body is required.

A request can only be cancelled if its current status is:
- `pending`
- `confirmed`
- `waitlisted`

**Response — 200 OK**

```json
{
  "message": "Request cancelled successfully.",
  "request": {
    "id": 12,
    "status": "cancelled"
  }
}
```

**Possible errors:**
- `400` – Invalid appointment ID.
- `401` – Missing or invalid token.
- `403` – User does not have the customer role.
- `404` – Request not found or cannot be cancelled.
- `500` – Server error.

---

## 5. HTTP Status Codes

| Status Code | Meaning |
|---|---|
| `200 OK` | Request completed successfully. |
| `201 Created` | A new resource was created. |
| `400 Bad Request` | Invalid or missing input. |
| `401 Unauthorized` | Authentication is missing or invalid. |
| `403 Forbidden` | The authenticated user does not have the required role. |
| `404 Not Found` | The requested resource was not found or cannot be modified. |
| `409 Conflict` | A resource conflicts with existing data, such as a duplicate email. |
| `500 Internal Server Error` | An unexpected server error occurred. |

---

## 6. Important Notes

- Protected endpoints require a valid JWT token.
- Customer and business IDs are obtained from the verified token.
- Passwords are hashed using bcrypt before being stored.
- Password hashes are never returned in API responses.
- SQL queries use parameterized values to reduce SQL injection risks.
- Appointment requests belong to one customer and one business.
- Cancelled appointment requests cannot be reopened through the status update endpoint.