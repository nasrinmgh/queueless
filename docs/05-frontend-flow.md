# 05 — Frontend Flow

## 1. Overview

QueueLess uses Vanilla JavaScript, HTML, and Tailwind CSS for the frontend.

JavaScript handles:
- Form validation and submission.
- API communication.
- Authentication and session management.
- Dashboard data rendering.
- Appointment request management.
- User interactions and navigation.

Authentication data is stored in `localStorage`:
- `token`: JWT authentication token.
- `user`: logged-in user information, including their role.

## 2. Registration

**File:** `signup.js`

Users can register as either a Customer or a Business.

### Flow

1. User selects an account type.
2. The form updates its name label and submit button.
3. JavaScript validates the required fields, email, password length, and password confirmation.
4. The registration request is sent to the appropriate endpoint:

| Account type | Endpoint |
|---|---|
| Customer | `POST /api/customers` |
| Business | `POST /api/businesses` |

5. On success, the form is reset and a success message is displayed.
6. On failure, an error message is displayed.

Registration does not automatically log the user in. Users must log in separately.

## 3. Login

**File:** `login.js`

Users select their account type and enter their email and password.

### Flow

1. JavaScript validates the input fields.
2. The login request is sent to the appropriate endpoint:

| Account type | Endpoint |
|---|---|
| Customer | `POST /api/customers/login` |
| Business | `POST /api/businesses/login` |

3. On successful authentication, the JWT token and user information are stored in `localStorage`.
4. Users are redirected to their respective dashboards.

| Account type | Destination |
|---|---|
| Customer | `/customer-dashboard/` |
| Business | `/business-dashboard/` |

## 4. Business Directory

**File:** `businesses.js`

The Business Directory displays publicly available businesses.

### Flow

1. JavaScript requests the business list using `GET /api/businesses`.
2. Business information is rendered dynamically.
3. Users can select a business and navigate to the new request page.
4. The selected business ID is passed through the URL as a query parameter.

Example:

`/new-request/?businessId=1`

The page also provides navigation and logout functionality.

## 5. New Appointment Request

**File:** `new-request.js`

Customers use this page to submit appointment requests to a selected business.

### Flow

1. JavaScript reads the `businessId` from the URL.
2. The selected business is loaded from the public business list.
3. The customer enters the service type, preferred date range, and optional description.
4. The form validates the dates and required fields.
5. The request is submitted using:

`POST /api/appointments`

The request includes:
- `business_id`
- `service_type`
- `description`
- `preferred_date_from`
- `preferred_date_to`

The JWT token is sent in the Authorization header.

On success, a confirmation message is displayed. Customers can also submit another request.

## 6. Customer Dashboard

**File:** `customer-dashboard.js`

The Customer Dashboard allows customers to view and manage their appointment requests.

### Data loading

Requests are retrieved using:

`GET /api/appointments/my-requests`

### Features

- View all appointment requests.
- Filter requests by status.
- View request details.
- Cancel eligible requests.

### Cancellation

Customers can cancel requests with the following statuses:
- Pending
- Confirmed
- Waitlisted

Cancellation uses:

`PUT /api/appointments/:id/cancel`

After a successful cancellation, the request list is refreshed and a confirmation message is displayed.

## 7. Business Dashboard

**File:** `business-dashboard.js`

The Business Dashboard allows businesses to manage incoming appointment requests and their business profile.

### Data loading

| Data | Endpoint |
|---|---|
| Appointment requests | `GET /api/appointments/business-requests` |
| Business profile | `GET /api/businesses/profile` |

### Dashboard sections

- **Overview:** Displays request summaries and recent requests.
- **Incoming Requests:** Displays pending requests.
- **All Requests:** Displays all appointment requests.
- **Business Profile:** Allows businesses to view and update their profile.
- **Settings:** Displays informational settings.

### Appointment management

Businesses can update request statuses using:

`PUT /api/appointments/:id/status`

Available actions depend on the current status:

| Current status | Available actions |
|---|---|
| Pending | Confirm, Waitlist, Reject |
| Waitlisted | Confirm, Reject |
| Confirmed | No further decision actions |
| Rejected | No further decision actions |
| Cancelled | No further decision actions |

When confirming a request, the business must provide an appointment date and time within the customer's preferred date range.

### Profile management

Businesses can update their profile using:

`PUT /api/businesses/profile`

Profile information includes:
- Business name
- Phone
- Service category
- Working hours
- Address
- Description

## 8. Session Management

Protected frontend pages check authentication data and user roles before loading dashboard content.

- Missing or invalid local authentication data redirects users to the login page.
- API responses with status `401` trigger `handleSessionExpired()`.
- The session expiration handler clears the stored token and user information and displays the session-expired message.

A `403` response indicates that the authenticated user does not have permission to access the requested resource.

## 9. Forgot Password

**File:** `forgot-password.js`

The current implementation is frontend-only.

It validates the email and account type, then displays a confirmation message.

No password recovery API or email delivery is currently implemented.

## 10. Frontend Limitations

The following functionality is not implemented yet:

- Actual password recovery and email delivery.
- Automatic login after registration.
- Additional functionality in the Settings section.

These are outside the current MVP scope.