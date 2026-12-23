# QueueLess

**Appointment requests and waitlists for small businesses, without the back-and-forth.**

🔗 **Live demo:** [Try Queueless](https://queueless-fullstack.vercel.app/)

QueueLess is a full-stack web application that helps small businesses manage appointment requests. Customers browse businesses, submit a request with a preferred date range, and track its status online. Businesses review incoming requests and confirm, waitlist, or reject them.

## Screenshots

### Landing Page

![Landing page](docs/screenshots/landing-page.png)

### Customer

| Find Businesses                                          | Request an Appointment                             |
| -------------------------------------------------------- | -------------------------------------------------- |
| ![Find businesses](docs/screenshots/find-businesses.png) | ![Request form](docs/screenshots/request-form.png) |

| Customer Dashboard                                             |
| -------------------------------------------------------------- |
| ![Customer dashboard](docs/screenshots/customer-dashboard.png) |

### Business

| Business Dashboard                                             | Business Profile                                           |
| -------------------------------------------------------------- | ---------------------------------------------------------- |
| ![Business dashboard](docs/screenshots/business-dashboard.png) | ![Business profile](docs/screenshots/business-profile.png) |

## The Problem

Small businesses often handle appointments through calls and messages. Customers don't know whether their request was received, and both sides struggle to keep track of everything. QueueLess makes the process transparent and organized.

## Features

**Customers**

- Register and log in
- Browse the public business directory
- Submit an appointment request with a service type, description, and preferred date range
- Track request status: `pending`, `confirmed`, `waitlisted`, `rejected`, `cancelled`
- Cancel their own requests

**Businesses**

- Register and log in
- Manage a public profile (phone, working hours, category, address, description)
- View incoming requests, filtered by status
- Confirm a request by assigning an appointment date and time, waitlist it, or reject it

**Security**

- Passwords hashed with bcrypt
- JWT authentication (1-hour expiry)
- Role-based authorization (`customer` / `business`)
- Ownership checks, so users can only access their own requests
- Parameterized SQL queries

## Tech Stack

| Layer    | Technology                                                       |
| -------- | ---------------------------------------------------------------- |
| Frontend | HTML, CSS, JavaScript, Vite, Tailwind CSS                        |
| Backend  | Node.js, Express.js                                              |
| Database | PostgreSQL                                                       |
| Auth     | JSON Web Tokens, bcrypt                                          |
| Hosting  | vercel.com (frontend), vercel.com (backend), neon.com (database) |

## Architecture

```text
Customer / Business
        |
   Frontend (Vite + Tailwind)
        |
      HTTP
        |
   Express API ── authMiddleware ── authorizeRole
        |
   PostgreSQL
```

```text
queueless/
├── queueless-frontend/
│   ├── src/
│   └── package.json
├── queueless-backend/
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/db.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   └── authorizeRole.js
│   │   └── routes/
│   │       ├── appointmentRoutes.js
│   │       ├── businessRoutes.js
│   │       └── customerRoutes.js
│   └── package.json
├── docs/
└── README.md
```

## API Overview

| Method | Endpoint                              | Access   | Description                                               |
| ------ | ------------------------------------- | -------- | --------------------------------------------------------- |
| GET    | `/api/businesses`                     | Public   | List businesses                                           |
| POST   | `/api/businesses`                     | Public   | Register a business                                       |
| POST   | `/api/businesses/login`               | Public   | Business login                                            |
| GET    | `/api/businesses/profile`             | Business | Get own profile                                           |
| PUT    | `/api/businesses/profile`             | Business | Update own profile                                        |
| POST   | `/api/customers`                      | Public   | Register a customer                                       |
| POST   | `/api/customers/login`                | Public   | Customer login                                            |
| POST   | `/api/appointments`                   | Customer | Create an appointment request                             |
| GET    | `/api/appointments/my-requests`       | Customer | List own requests                                         |
| PUT    | `/api/appointments/:id/cancel`        | Customer | Cancel own request                                        |
| GET    | `/api/appointments/business-requests` | Business | List requests (optional `?status=`)                       |
| PUT    | `/api/appointments/:id/status`        | Business | Update status (`appointment_at` required for `confirmed`) |

Protected routes expect an `Authorization: Bearer <token>` header.

## Database

Three tables: `businesses`, `customer`, and `appointment_requests`, which links customers to businesses. Statuses and date ranges are validated with `CHECK` constraints. The full schema is in [`queueless-schema.sql`](queueless-schema.sql) and documented in [`docs/02-database-schema.md`](docs/02-database-schema.md).

## Demo Accounts

Two public demo accounts are available for quick evaluation. Each is seeded only if its email is not already present, so existing accounts and profiles are never overwritten. The seed also creates fictional appointment requests between the demo customer and demo business.

| Role     | Email                      | Password           | Login page                              |
| -------- | -------------------------- | ------------------ | --------------------------------------- |
| Business | `business@queueless.demo`  | `Business@Demo123` | `/login` (pre-filled by default)        |
| Customer | `customer@queueless.demo`  | `Customer@Demo123` | `/login?demo=customer` (pre-filled)     |

The login page pre-fills the business demo credentials by default. To pre-fill the customer demo credentials instead, open `/login?demo=customer` (or `/login/?demo=customer`). Both accounts authenticate through the existing login API and redirect to their respective dashboards.

Seed the demo data (from `queueless-backend`) against the database configured in `.env` (local PostgreSQL or a Neon `DATABASE_URL`):

```bash
cd queueless-backend
npm run seed:demo
```

The seed is idempotent: re-running it skips accounts and sample requests that already exist. It does **not** reset demo data on login. Changes made while exploring the demo persist, and existing demo records are never overwritten or updated by the seed. Because the demo accounts are public and shared, multiple visitors can see or change the same demo records; if sample requests are deleted, re-running the seed inserts them again, while modified requests remain as changed. Fully resetting the demo requires manually removing the demo business, demo customer, and their appointment requests (deleting the business cascades its requests) and running the seed again.

## Running Locally

**Prerequisites:** Node.js, PostgreSQL

```bash
git clone https://github.com/nasrinmgh/queueless.git
cd queueless
```

**1. Database**

```bash
createdb queueless
psql -d queueless -f queueless-schema.sql
```

**2. Backend**

```bash
cd queueless-backend
npm install
```

Create `.env`:

```env
PORT=3001
DB_USER=your_db_user
DB_HOST=localhost
DB_NAME=queueless
DB_PASSWORD=your_db_password
DB_PORT=5432
JWT_SECRET=your_secret_key
```

```bash
npm run dev
```

**3. Frontend**

```bash
cd queueless-frontend
npm install
npm run dev
```

## Deployment

| Part     | Platform           | Notes                                                                           |
| -------- | ------------------ | ------------------------------------------------------------------------------- |
| Frontend | YOUR_FRONTEND_HOST | Build with `npm run build`; set the API base URL to the deployed backend        |
| Backend  | YOUR_BACKEND_HOST  | Set the environment variables listed above; CORS must allow the frontend origin |
| Database | YOUR_DB_HOST       | Apply `queueless-schema.sql`                                                    |

Never commit `.env` files or credentials.

## Documentation

- [Project overview](docs/01-project-overview.md)
- [Database schema](docs/02-database-schema.md)
- [Backend architecture](docs/03-backend-architecture.md)
- [API documentation](docs/04-api-documentation.md)
- [Frontend flow](docs/05-frontend-flow.md)

## Known Limitations

- No automated email notifications
- Waitlist allocation is manual; automatic slot assignment is not implemented yet
- No payments, reviews, or calendar integrations
- Schema naming is inconsistent between tables (`password_hash` vs `passwordHash`); see the schema docs

## Roadmap

- Automatic waitlist promotion when a slot opens
- Email notifications for status changes
- Calendar integration
- Consistent `snake_case` schema cleanup

## Author

Built by [nasrinmgh](https://github.com/nasrinmgh).

## License

This project is currently not licensed for redistribution.
