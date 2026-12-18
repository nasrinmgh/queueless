# QueueLess – Database Schema

## 1. Overview

QueueLess uses a PostgreSQL database to store business accounts, customer accounts, and appointment requests.

The database currently contains three main tables:

| Table                  | Responsibility                                                    |
| ---------------------- | ----------------------------------------------------------------- |
| `businesses`           | Stores business account and profile information.                  |
| `customer`             | Stores customer account information.                              |
| `appointment_requests` | Stores appointment requests submitted by customers to businesses. |

---

## 2. Table: `businesses`

This table stores business account information and the profile details displayed in the public business directory.

### Columns

| Column             | Data type   | Nullable | Default        | Description                                   |
| ------------------ | ----------- | -------- | -------------- | --------------------------------------------- |
| `id`               | integer     | NO       | Auto-generated | Unique business identifier.                   |
| `name`             | varchar     | NO       | —              | Business name.                                |
| `email`            | varchar     | NO       | —              | Business email address.                       |
| `password_hash`    | text        | NO       | —              | Hashed password.                              |
| `created_at`       | timestamptz | YES      | `now()`        | Account creation timestamp.                   |
| `phone`            | varchar     | YES      | —              | Business contact phone number.                |
| `working_hours`    | text        | YES      | —              | Business working hours.                       |
| `service_category` | varchar     | YES      | —              | Category of service provided by the business. |
| `address`          | text        | YES      | —              | Business address.                             |
| `description`      | text        | YES      | —              | Description of the business and its services. |

### Constraints

- `PRIMARY KEY (id)`: Every business has a unique identifier.
- `UNIQUE (email)`: Two business accounts cannot use the same email address.
- `NOT NULL`: The `id`, `name`, `email`, and `password_hash` columns must contain values.
- The profile fields `phone`, `working_hours`, `service_category`, `address`, and `description` are nullable.

### Important notes

- Passwords are stored as bcrypt hashes, not as plain text.
- During registration, the password is hashed using `bcrypt.hash()`.
- During login, `bcrypt.compare()` checks the entered password against the stored hash.
- `created_at` records when the account was created.
- The public business directory returns `id`, `name`, `service_category`, `address`, `description`, and `working_hours`.
- The business profile also stores `phone`, which is optional.

---

## 3. Table: `customer`

This table stores customer account information.

### Columns

| Column         | Data type | Nullable | Default             | Description                 |
| -------------- | --------- | -------- | ------------------- | --------------------------- |
| `id`           | integer   | NO       | Auto-generated      | Unique customer identifier. |
| `name`         | varchar   | NO       | —                   | Customer name.              |
| `email`        | varchar   | NO       | —                   | Customer email address.     |
| `passwordHash` | text      | NO       | —                   | Hashed password.            |
| `createdAt`    | timestamp | YES      | `CURRENT_TIMESTAMP` | Account creation timestamp. |

### Constraints

- `PRIMARY KEY (id)`: Every customer has a unique identifier.
- `UNIQUE (email)`: Two customer accounts cannot use the same email address.
- `NOT NULL`: The `id`, `name`, `email`, and `passwordHash` columns must contain values.

### Important notes

- Customer passwords are stored as hashes, not plain text.
- The `email` uniqueness constraint applies within the `customer` table.
- The same email address can currently exist in both the `customer` and `businesses` tables.

---

## 4. Table: `appointment_requests`

This is the central table of QueueLess.

It stores appointment requests submitted by customers to businesses and tracks their status throughout the appointment process.

### Columns

| Column                | Data type   | Nullable | Default        | Description                                              |
| --------------------- | ----------- | -------- | -------------- | -------------------------------------------------------- |
| `id`                  | integer     | NO       | Auto-generated | Unique request identifier.                               |
| `business_id`         | integer     | NO       | —              | References the business receiving the request.           |
| `customer_id`         | integer     | NO       | —              | References the customer who created the request.         |
| `service_type`        | varchar     | NO       | —              | Type of service requested.                               |
| `description`         | text        | YES      | —              | Additional information about the request.                |
| `preferred_date_from` | date        | NO       | —              | First acceptable date for the customer.                  |
| `preferred_date_to`   | date        | NO       | —              | Last acceptable date for the customer.                   |
| `status`              | varchar     | NO       | `'pending'`    | Current request status.                                  |
| `appointment_at`      | timestamptz | YES      | —              | Exact date and time of the assigned appointment.         |
| `created_at`          | timestamptz | YES      | `now()`        | Request creation timestamp.                              |
| `updated_at`          | timestamptz | YES      | `now()`        | Timestamp of the latest update, when explicitly updated. |

### Understanding the date columns

There are three different date-related columns because they represent different things.

**1. `preferred_date_from`**

The earliest date on which the customer can attend.

**2. `preferred_date_to`**

The latest date on which the customer can attend.

**3. `appointment_at`**

The actual appointment date and time assigned by the business.

Example:

- Customer's preferred date range: January 15–20, 2027.
- Business assigns an appointment: January 17, 2027 at 10:30.

In this example, the preferred dates use the `DATE` type because the customer only specifies calendar days. The actual appointment uses `TIMESTAMPTZ` because it represents a specific moment in time.

### Request statuses

The `status` column indicates the current state of an appointment request.

| Status       | Meaning                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------ |
| `pending`    | The request has been submitted and is waiting for business review.                         |
| `confirmed`  | The business has assigned an appointment date and time.                                    |
| `waitlisted` | No suitable appointment is currently available, but a future opening may become available. |
| `rejected`   | The business cannot offer an appointment within the customer's preferred date range.       |
| `cancelled`  | The request has been cancelled.                                                            |

**Status ownership:** The customer submits the request, but the business controls the review and confirmation process. A customer must not be allowed to submit a request with an arbitrary status.

The database default is:

```sql
DEFAULT 'pending'
```

This ensures that a new request starts with the `pending` status when no explicit value is provided.

### Appointment confirmation logic

Changing the status to `confirmed` is not enough on its own.

The business must also assign an actual appointment date and time to `appointment_at`.

Example:

```sql
UPDATE appointment_requests
SET
    status = 'confirmed',
    appointment_at = '2027-01-17 10:30:00+01',
    updated_at = NOW()
WHERE id = 1;
```

Both the status and appointment time should be updated together as one logical operation.

### Waitlist logic

When a suitable appointment slot becomes available:

1. Find waitlisted requests whose preferred date range includes the available slot.
2. Prioritize the oldest eligible request using `created_at ASC`.
3. Assign the available appointment time.
4. Change its status from `waitlisted` to `confirmed`.

The `appointment_at` column must be populated when the request is confirmed.

_Note: This describes the intended QueueLess business logic. Automatic waitlist allocation is not necessarily implemented yet._

---

## 5. Relationships Between Tables

The `appointment_requests` table connects customers and businesses.

### Foreign keys

| Column        | References       | Purpose                                          |
| ------------- | ---------------- | ------------------------------------------------ |
| `business_id` | `businesses(id)` | Identifies the business receiving the request.   |
| `customer_id` | `customer(id)`   | Identifies the customer who created the request. |

### Relationship types

**Customer → Appointment Requests**

One customer can create multiple appointment requests, but each request belongs to one customer.

**Business → Appointment Requests**

One business can receive multiple appointment requests, but each request belongs to one business.

Both relationships are One-to-Many.

### Relationship diagram

```text
customer
   |
   | id
   |
   | 1
   |
   | *
appointment_requests
   |
   | *
   |
   | 1
   |
   | id
businesses
```

### Foreign key deletion behavior

- `business_id` references `businesses(id)` with `ON DELETE CASCADE`. Deleting a business also deletes its related appointment requests.
- `customer_id` references `customer(id)` without an explicit deletion action. PostgreSQL uses `NO ACTION` by default, so a customer with related requests cannot normally be deleted while those references remain.

---

## 6. Database Constraints

Constraints protect the database from invalid or inconsistent data.

The `appointment_requests` table currently has the following important constraints:

### Primary key

```sql
PRIMARY KEY (id)
```

Every appointment request has a unique ID.

### Foreign keys

```sql
FOREIGN KEY (business_id)
REFERENCES businesses(id)
ON DELETE CASCADE
```

```sql
FOREIGN KEY (customer_id)
REFERENCES customer(id)
```

These constraints ensure that every request references an existing customer and business.

### Preferred date validation

```sql
CHECK (preferred_date_to >= preferred_date_from)
```

This prevents a customer from selecting an end date earlier than the start date.

### Status validation

```sql
CHECK (
    status IN (
        'pending',
        'waitlisted',
        'confirmed',
        'rejected',
        'cancelled'
    )
)
```

This prevents invalid status values from being stored.

---

## 7. Technical Notes and Known Inconsistencies

The current database schema contains a few inconsistencies that should be considered during future maintenance.

### 7.1 Column naming

The naming conventions are not consistent:

| Businesses      | Customer       |
| --------------- | -------------- |
| `password_hash` | `passwordHash` |
| `created_at`    | `createdAt`    |

The project should eventually use one consistent naming convention, preferably `snake_case`.

### 7.2 Timestamp types

- `businesses.created_at` uses `TIMESTAMP WITH TIME ZONE`.
- `customer.createdAt` uses `TIMESTAMP WITHOUT TIME ZONE`.
- The appointment request timestamps use `TIMESTAMP WITH TIME ZONE`.

For timestamps representing real-world events, `TIMESTAMPTZ` is generally preferable.

### 7.3 `updated_at` behavior

The default value `now()` only sets the initial timestamp.

It does not automatically update the column whenever the row changes.

The backend must explicitly update `updated_at`, or a database trigger must be implemented.

### 7.4 Duplicate CHECK constraints

The current database contains duplicate checks for:

- Preferred date validation.
- Appointment status validation.

These constraints are redundant. They should be reviewed and cleaned up in a future database maintenance step after checking the migrations and application code.

They do not mean the database is currently unable to validate these values.

---

## 8. Summary

The current QueueLess database has three main responsibilities:

1. Store business accounts and business profile information.
2. Store customer accounts.
3. Manage appointment requests and their relationships with customers and businesses.

The `appointment_requests` table connects the other two tables through foreign keys and stores the complete request lifecycle, from initial submission to confirmation, waitlisting, rejection, or cancellation.

**Important:** This document describes the existing database structure and the intended business logic discussed during development. It does not imply that every described workflow has already been implemented in the backend.
