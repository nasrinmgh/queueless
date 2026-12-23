import { describe, it, expect, beforeEach, afterAll } from "vitest";

function futureDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const pool = require("../src/config/db");

describe("Appointment Creation API", () => {
  let customerId;
  let businessId;
  let customerToken;
  let businessToken;

  beforeEach(async () => {
    await pool.query("DELETE FROM appointment_requests");
    await pool.query("DELETE FROM businesses");
    await pool.query("DELETE FROM customer");

    const customerResult = await pool.query(
      `INSERT INTO customer (name, email, "passwordHash")
       VALUES ($1, $2, $3)
       RETURNING id`,
      ["Test Customer", "appointment-customer@example.com", "test_hash"],
    );

    customerId = customerResult.rows[0].id;

    const businessResult = await pool.query(
      `INSERT INTO businesses (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id`,
      ["Test Business", "appointment-business@example.com", "test_hash"],
    );

    businessId = businessResult.rows[0].id;

    customerToken = jwt.sign(
      { id: customerId, role: "customer" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );

    businessToken = jwt.sign(
      { id: businessId, role: "business" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );
  });

  it("should create an appointment request successfully", async () => {
    const response = await request(app)
      .post("/api/appointments")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        business_id: businessId,
        service_type: "Bicycle Repair",
        description: "My bicycle needs repair",
        preferred_date_from: "2027-01-15",
        preferred_date_to: "2027-01-20",
      });

    expect(response.status).toBe(201);
    expect(response.body.customer_id).toBe(customerId);
    expect(response.body.business_id).toBe(businessId);
    expect(response.body.status).toBe("pending");
  });

  it("should reject a request with missing required fields", async () => {
    const response = await request(app)
      .post("/api/appointments")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        business_id: businessId,
        service_type: "Bicycle Repair",
      });

    expect(response.status).toBe(400);
  });

  it("should reject an invalid business ID", async () => {
    const response = await request(app)
      .post("/api/appointments")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        business_id: 999999,
        service_type: "Bicycle Repair",
        preferred_date_from: "2027-01-15",
        preferred_date_to: "2027-01-20",
      });

    expect(response.status).toBe(400);
  });

  it("should reject a preferred start date in the past", async () => {
    const response = await request(app)
      .post("/api/appointments")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        business_id: businessId,
        service_type: "Bicycle Repair",
        preferred_date_from: "2020-01-01",
        preferred_date_to: "2020-01-05",
      });

    expect(response.status).toBe(400);
  });

  it("should reject an end date earlier than the start date", async () => {
    const response = await request(app)
      .post("/api/appointments")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        business_id: businessId,
        service_type: "Bicycle Repair",
        preferred_date_from: "2027-01-20",
        preferred_date_to: "2027-01-15",
      });

    expect(response.status).toBe(400);
  });

  it("should reject access without authentication", async () => {
    const response = await request(app).post("/api/appointments").send({
      business_id: businessId,
      service_type: "Bicycle Repair",
      preferred_date_from: "2027-01-15",
      preferred_date_to: "2027-01-20",
    });

    expect(response.status).toBe(401);
  });

  //// Customer's Requests Test
  describe("Get Customer Requests API", () => {
    it("should return customer's own requests", async () => {
      const response = await request(app)
        .get("/api/appointments/my-requests")
        .set("Authorization", `Bearer ${customerToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it("should include business information in requests", async () => {
      const response = await request(app)
        .get("/api/appointments/my-requests")
        .set("Authorization", `Bearer ${customerToken}`);

      expect(response.status).toBe(200);

      if (response.body.length > 0) {
        expect(response.body[0]).toHaveProperty("business_name");
        expect(response.body[0]).toHaveProperty("business_address");
      }
    });

    it("should reject requests without authentication", async () => {
      const response = await request(app).get("/api/appointments/my-requests");

      expect(response.status).toBe(401);
    });
  });

  //// GET /business-requests
  describe("Get Business Requests API", () => {
    it("should return business requests successfully", async () => {
      const response = await request(app)
        .get("/api/appointments/business-requests")
        .set("Authorization", `Bearer ${businessToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it("should reject access from customers", async () => {
      const response = await request(app)
        .get("/api/appointments/business-requests")
        .set("Authorization", `Bearer ${customerToken}`);

      expect(response.status).toBe(403);
    });

    it("should reject requests without authentication", async () => {
      const response = await request(app).get(
        "/api/appointments/business-requests",
      );

      expect(response.status).toBe(401);
    });

    it("should return only requests belonging to the authenticated business", async () => {
      // Create a second business
      const secondBusiness = await pool.query(
        `INSERT INTO businesses (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id`,
        ["Second Business", "second-business@example.com", "test_hash"],
      );

      const secondBusinessId = secondBusiness.rows[0].id;

      // Create a request for the first business
      await pool.query(
        `INSERT INTO appointment_requests
     (business_id, customer_id, service_type, preferred_date_from, preferred_date_to)
     VALUES ($1, $2, $3, $4, $5)`,
        [businessId, customerId, "Repair", "2027-01-15", "2027-01-20"],
      );

      // Create a request for the second business
      await pool.query(
        `INSERT INTO appointment_requests
     (business_id, customer_id, service_type, preferred_date_from, preferred_date_to)
     VALUES ($1, $2, $3, $4, $5)`,
        [
          secondBusinessId,
          customerId,
          "Maintenance",
          "2027-01-15",
          "2027-01-20",
        ],
      );

      const response = await request(app)
        .get("/api/appointments/business-requests")
        .set("Authorization", `Bearer ${businessToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].business_id).toBe(businessId);
    });
  });

  //// PUT: Change the Status (For Businesses)
  describe("Update Appointment Status API", () => {
    it("should confirm an appointment and assign appointment time", async () => {
      const appointment = await pool.query(
        `INSERT INTO appointment_requests
       (business_id, customer_id, service_type, preferred_date_from, preferred_date_to)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
        [businessId, customerId, "Repair", "2027-01-15", "2027-01-20"],
      );

      const appointmentId = appointment.rows[0].id;

      const response = await request(app)
        .put(`/api/appointments/${appointmentId}/status`)
        .set("Authorization", `Bearer ${businessToken}`)
        .send({
          status: "confirmed",
          appointment_at: "2027-01-17T10:30:00+01:00",
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe("confirmed");
      expect(response.body.appointment_at).toBeTruthy();
    });
    //// To Set the Time between Customer's Preferred Dates
    it("should reject confirmation before the preferred date range", async () => {
      const appointment = await pool.query(
        `INSERT INTO appointment_requests
     (business_id, customer_id, service_type, preferred_date_from, preferred_date_to)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
        [businessId, customerId, "Repair", "2027-01-15", "2027-01-20"],
      );

      const appointmentId = appointment.rows[0].id;

      const response = await request(app)
        .put(`/api/appointments/${appointmentId}/status`)
        .set("Authorization", `Bearer ${businessToken}`)
        .send({
          status: "confirmed",
          appointment_at: "2027-01-14T10:30:00+01:00",
        });

      expect(response.status).toBe(400);

      const result = await pool.query(
        "SELECT status FROM appointment_requests WHERE id = $1",
        [appointmentId],
      );

      expect(result.rows[0].status).toBe("pending");
    });

    it("should reject confirmation after the preferred date range", async () => {
      const appointment = await pool.query(
        `INSERT INTO appointment_requests
     (business_id, customer_id, service_type, preferred_date_from, preferred_date_to)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
        [businessId, customerId, "Repair", "2027-01-15", "2027-01-20"],
      );

      const appointmentId = appointment.rows[0].id;

      const response = await request(app)
        .put(`/api/appointments/${appointmentId}/status`)
        .set("Authorization", `Bearer ${businessToken}`)
        .send({
          status: "confirmed",
          appointment_at: "2027-01-21T10:30:00+01:00",
        });

      expect(response.status).toBe(400);

      const result = await pool.query(
        "SELECT status FROM appointment_requests WHERE id = $1",
        [appointmentId],
      );

      expect(result.rows[0].status).toBe("pending");
    });
    //// Impossibility of changing Cancelled to Confirmed
    it("should reject changing rejected request to confirmed", async () => {
      const appointment = await pool.query(
        `INSERT INTO appointment_requests
     (business_id, customer_id, service_type, preferred_date_from, preferred_date_to, status)
     VALUES ($1, $2, $3, $4, $5, 'rejected')
     RETURNING id`,
        [businessId, customerId, "Repair", "2027-01-15", "2027-01-20"],
      );

      const response = await request(app)
        .put(`/api/appointments/${appointment.rows[0].id}/status`)
        .set("Authorization", `Bearer ${businessToken}`)
        .send({
          status: "confirmed",
          appointment_at: "2027-01-17T10:30:00+01:00",
        });

      expect(response.status).toBe(400);
    });

    it("should reject changing confirmed request to waitlisted", async () => {
      const appointment = await pool.query(
        `INSERT INTO appointment_requests
     (business_id, customer_id, service_type, preferred_date_from, preferred_date_to, status, appointment_at)
     VALUES ($1, $2, $3, $4, $5, 'confirmed', $6)
     RETURNING id`,
        [
          businessId,
          customerId,
          "Repair",
          "2027-01-15",
          "2027-01-20",
          "2027-01-17T10:30:00+01:00",
        ],
      );

      const response = await request(app)
        .put(`/api/appointments/${appointment.rows[0].id}/status`)
        .set("Authorization", `Bearer ${businessToken}`)
        .send({ status: "waitlisted" });

      expect(response.status).toBe(400);
    });
    //// Preventing a Business from Cancelling other Businesses' Requests
    it("should prevent a business from updating another business's request", async () => {
      const anotherBusiness = await pool.query(
        `INSERT INTO businesses (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id`,
        ["Another Business", "anotherbusiness@example.com", "hashedpassword"],
      );

      const appointment = await pool.query(
        `INSERT INTO appointment_requests
     (business_id, customer_id, service_type, preferred_date_from, preferred_date_to)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
        [
          anotherBusiness.rows[0].id,
          customerId,
          "Repair",
          "2027-01-10",
          "2027-01-15",
        ],
      );

      const response = await request(app)
        .put(`/api/appointments/${appointment.rows[0].id}/status`)
        .set("Authorization", `Bearer ${businessToken}`)
        .send({
          status: "confirmed",
          appointment_at: "2027-01-12T10:00:00Z",
        });

      expect(response.status).toBe(404);

      const result = await pool.query(
        "SELECT status FROM appointment_requests WHERE id = $1",
        [appointment.rows[0].id],
      );

      expect(result.rows[0].status).toBe("pending");
    });
    //// Change Status to Waitlisted
    it("should move an appointment request to waitlisted status", async () => {
      const appointment = await pool.query(
        `INSERT INTO appointment_requests
     (business_id, customer_id, service_type, preferred_date_from, preferred_date_to)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
        [businessId, customerId, "Repair", "2027-01-15", "2027-01-20"],
      );

      const appointmentId = appointment.rows[0].id;

      const response = await request(app)
        .put(`/api/appointments/${appointmentId}/status`)
        .set("Authorization", `Bearer ${businessToken}`)
        .send({
          status: "waitlisted",
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe("waitlisted");
      expect(response.body.appointment_at).toBeNull();
    });
    //// Confirmation with an Appointment Time
    it("should reject confirmation without appointment time", async () => {
      const appointment = await pool.query(
        `INSERT INTO appointment_requests
     (business_id, customer_id, service_type, preferred_date_from, preferred_date_to)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
        [businessId, customerId, "Repair", "2027-01-15", "2027-01-20"],
      );

      const response = await request(app)
        .put(`/api/appointments/${appointment.rows[0].id}/status`)
        .set("Authorization", `Bearer ${businessToken}`)
        .send({ status: "confirmed" });

      expect(response.status).toBe(400);
    });
  });

  //// Request Cancellation by Customer
  describe("Cancel Appointment API", () => {
    it("should allow a customer to cancel their request", async () => {
      const appointment = await pool.query(
        `INSERT INTO appointment_requests
       (business_id, customer_id, service_type, preferred_date_from, preferred_date_to)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
        [businessId, customerId, "Repair", "2027-01-10", "2027-01-15"],
      );

      const appointmentId = appointment.rows[0].id;

      const response = await request(app)
        .put(`/api/appointments/${appointmentId}/cancel`)
        .set("Authorization", `Bearer ${customerToken}`);
      const result = await pool.query(
        "SELECT status FROM appointment_requests WHERE id = $1",
        [appointmentId],
      );

      expect(result.rows[0].status).toBe("cancelled");
      expect(response.status).toBe(200);
    });
    ////
    it("should prevent a customer from cancelling another customer's request", async () => {
      // Create another customer
      const anotherCustomer = await pool.query(
        `INSERT INTO customer (name, email, "passwordHash")
     VALUES ($1, $2, $3)
     RETURNING id`,
        ["Another Customer", "another@example.com", "hashedpassword"],
      );

      // Create an appointment for that customer
      const appointment = await pool.query(
        `INSERT INTO appointment_requests
     (business_id, customer_id, service_type, preferred_date_from, preferred_date_to)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
        [
          businessId,
          anotherCustomer.rows[0].id,
          "Repair",
          "2027-01-10",
          "2027-01-15",
        ],
      );

      const response = await request(app)
        .put(`/api/appointments/${appointment.rows[0].id}/cancel`)
        .set("Authorization", `Bearer ${customerToken}`);

      expect(response.status).toBe(404);

      // Verify that the request was not cancelled
      const result = await pool.query(
        "SELECT status FROM appointment_requests WHERE id = $1",
        [appointment.rows[0].id],
      );

      expect(result.rows[0].status).toBe("pending");
    });
  });
  ////
});

afterAll(async () => {
  await pool.end();
});
