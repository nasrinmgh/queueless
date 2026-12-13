# QueueLess – Project Overview

## 1. Introduction

QueueLess is a full-stack web application designed to simplify appointment management between customers and small businesses.

The main idea is to reduce uncertainty and unnecessary waiting by allowing customers to submit appointment requests and track their status online.

Instead of repeatedly contacting a business to ask about availability, customers can check the progress of their requests through their accounts.

## 2. Problem Statement

Small businesses often manage appointment requests through phone calls, messages, or informal communication.

This can create several problems:

- Customers may not know whether their request has been received.
- Customers have to contact businesses repeatedly to check availability.
- Businesses may struggle to organize multiple appointment requests.
- Customers may wait without knowing whether an appointment is possible.

QueueLess aims to make this process more transparent and organized.

## 3. Project Goals

The main goals of QueueLess are:

- Allow customers to submit appointment requests online.
- Allow businesses to review and manage incoming requests.
- Let customers track the status of their requests.
- Provide a simple way for businesses to manage appointment availability.
- Reduce unnecessary communication between customers and businesses.

## 4. Target Users

QueueLess has two main user roles.

### 4.1 Customers

Customers can:

- Create an account and log in.
- Browse registered businesses.
- Select a business.
- Submit an appointment request.
- Specify a preferred date range.
- Describe the service they need.
- View and track their appointment requests.

### 4.2 Businesses

Businesses can:

- Create an account and log in.
- Receive appointment requests.
- Review incoming requests.
- Confirm requests by assigning an appointment date and time.
- Add requests to the waitlist when immediate availability is not possible.
- Reject requests when no suitable appointment is available.

## 5. Main Application Flow

### Customer Flow

```text
Create Account / Login
          |
          v
   Customer Dashboard
          |
          v
   Browse Businesses
          |
          v
   Select a Business
          |
          v
 Request an Appointment
          |
          v
 Track Request Status
```

### Business Flow

```text
Create Account / Login
          |
          v
   Business Dashboard
          |
          v
 View Incoming Requests
          |
          v
   Review a Request
          |
          v
  Choose an Action
          |
    +-----+------+
    |     |      |
    v     v      v
Confirm Waitlist Reject
```

## 6. Appointment Request Lifecycle

Every appointment request has a status that represents its current state.

| Status       | Description                                                             |
| ------------ | ----------------------------------------------------------------------- |
| `pending`    | Waiting for business review.                                            |
| `confirmed`  | An appointment date and time have been assigned.                        |
| `waitlisted` | Waiting for a suitable appointment slot to become available.            |
| `rejected`   | No suitable appointment can be offered within the preferred date range. |
| `cancelled`  | The request has been cancelled.                                         |

The business is responsible for reviewing requests and deciding whether an appointment can be offered.

## 7. MVP Scope

The first version of QueueLess focuses on the essential appointment request workflow.

### Included in the MVP

- Customer registration and login.
- Business registration and login.
- Separate customer and business dashboards.
- Public listing of registered businesses.
- Appointment request submission.
- Appointment request management.
- Request status tracking.
- Basic waitlist management.

### Not included in the initial MVP

The following features are outside the current MVP scope:

- Online payments.
- Customer reviews and ratings.
- Automated email notifications.
- Advanced analytics and reporting.
- Complex calendar integrations.
- Multiple employee scheduling.
- Advanced service catalogs.

These features may be considered in future versions if they become necessary.

## 8. Technology Stack

QueueLess is developed using the following technologies:

| Layer             | Technology            |
| ----------------- | --------------------- |
| Frontend          | HTML, CSS, JavaScript |
| Frontend tooling  | Vite                  |
| CSS framework     | Tailwind CSS          |
| Backend           | Node.js               |
| Backend framework | Express.js            |
| Database          | PostgreSQL            |
| Authentication    | JSON Web Tokens (JWT) |
| Password hashing  | bcrypt                |

## 9. Project Architecture

QueueLess follows a client-server architecture.

The frontend communicates with the backend through HTTP API requests.

The backend handles:

- Authentication and authorization.
- Request validation.
- Business logic.
- Database operations.

PostgreSQL stores the application data, including customer accounts, business accounts, and appointment requests.

```text
       Customer / Business
                |
                v
          Frontend
       (HTML, CSS, JS)
                |
             HTTP
                |
                v
          Express API
                |
       +--------+--------+
       |        |        |
       v        v        v
    Routes  Middleware  Logic
                |
                v
           PostgreSQL
```

## 10. Development Philosophy

QueueLess is being developed as a practical MVP.

The focus is on:

- Solving a real problem.
- Keeping the application simple and maintainable.
- Understanding the reasoning behind technical decisions.
- Building features based on actual requirements rather than unnecessary complexity.
- Maintaining clear documentation as the project grows.

The goal is not just to build an application that works, but to understand how its components interact and why each technical decision is made.
