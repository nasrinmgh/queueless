# QueueLess

**An appointment management system for small businesses.**

QueueLess is a full-stack web application designed to help small businesses manage customer appointment requests and waiting lists.

The goal is to make the appointment process more transparent by allowing customers to submit requests and track their status instead of waiting without clear information.

## Features

### Current Development

- Customer registration and login
- Business registration
- Password hashing with bcrypt
- JWT-based authentication
- Appointment request management
- PostgreSQL database integration

### Planned Features

- Role-based authorization for customers and business owners
- Appointment request status management
- Customer dashboard
- Business dashboard
- Waiting list management

## Tech Stack

**Frontend**

- JavaScript
- Vite
- Tailwind

**Backend**

- Node.js
- Express.js
- PostgreSQL
- JWT
- bcrypt

## Project Structure

```text
QueueLess/
├── queueless-frontend/
│   ├── src/
│   └── package.json
│
├── queueless-backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   └── routes/
│   └── package.json
│
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/nasrinmgh/queueless.git
cd queueless
```

### 2. Backend Setup

```bash
cd queueless-backend
npm install
```

Create a `.env` file in the backend directory and configure your environment variables:

```env
PORT=3001
DATABASE_URL=your_database_connection_string
JWT_SECRET=your_secret_key
```

Start the development server:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd queueless-frontend
npm install
npm run dev
```

## Project Status

QueueLess is currently under active development. New features and improvements are being implemented incrementally.

## License

This project is currently not licensed for redistribution.
