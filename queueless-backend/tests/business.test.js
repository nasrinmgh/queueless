import { describe, it, expect, beforeEach, afterAll } from "vitest";
const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/config/db");
const jwt = require("jsonwebtoken");

describe("Business Registration API", () => {
  beforeEach(async () => {
    await pool.query("DELETE FROM businesses");
  });

  it("should register a business successfully", async () => {
    const response = await request(app).post("/api/businesses").send({
      name: "Test Business",
      email: "business@example.com",
      password: "Test123456",
    });

    expect(response.status).toBe(201);
    expect(response.body.name).toBe("Test Business");
    expect(response.body.email).toBe("business@example.com");
    expect(response.body.password_hash).toBeUndefined();
  });

  it("should reject registration when required fields are missing", async () => {
    const response = await request(app).post("/api/businesses").send({
      email: "business@example.com",
    });

    expect(response.status).toBe(400);
  });

  it("should reject an invalid email", async () => {
    const response = await request(app).post("/api/businesses").send({
      name: "Test Business",
      email: "invalid-email",
      password: "Test123456",
    });

    expect(response.status).toBe(400);
  });

  it("should reject a short password", async () => {
    const response = await request(app).post("/api/businesses").send({
      name: "Test Business",
      email: "business@example.com",
      password: "123",
    });

    expect(response.status).toBe(400);
  });

  it("should reject duplicate email registration", async () => {
    const business = {
      name: "Test Business",
      email: "business@example.com",
      password: "Test123456",
    };

    await request(app).post("/api/businesses").send(business);

    const response = await request(app).post("/api/businesses").send(business);

    expect(response.status).toBe(409);
  });
});

// Login Business Test
describe("Business Login API", () => {
  const business = {
    name: "Login Test Business",
    email: "login-business@example.com",
    password: "Test123456",
  };

  beforeEach(async () => {
    await pool.query("DELETE FROM businesses");

    await request(app).post("/api/businesses").send(business);
  });

  it("should login successfully and return a JWT", async () => {
    const response = await request(app).post("/api/businesses/login").send({
      email: business.email,
      password: business.password,
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.email).toBe(business.email);
    expect(response.body.user.role).toBe("business");
  });

  it("should reject an incorrect password", async () => {
    const response = await request(app).post("/api/businesses/login").send({
      email: business.email,
      password: "WrongPassword123",
    });

    expect(response.status).toBe(401);
  });

  it("should reject an unregistered email", async () => {
    const response = await request(app).post("/api/businesses/login").send({
      email: "unknown@example.com",
      password: "Test123456",
    });

    expect(response.status).toBe(401);
  });

  it("should reject missing login fields", async () => {
    const response = await request(app).post("/api/businesses/login").send({
      email: business.email,
    });

    expect(response.status).toBe(400);
  });
});

//
describe("Business Profile API", () => {
  let businessId;
  let businessToken;

  beforeEach(async () => {
    await pool.query("DELETE FROM businesses");

    const response = await request(app).post("/api/businesses").send({
      name: "Profile Test Business",
      email: "profile@example.com",
      password: "Test123456",
    });

    businessId = response.body.id;

    businessToken = jwt.sign(
      { id: businessId, role: "business" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );
  });

  it("should get the business profile successfully", async () => {
    const response = await request(app)
      .get("/api/businesses/profile")
      .set("Authorization", `Bearer ${businessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(businessId);
    expect(response.body.email).toBe("profile@example.com");
  });

  it("should update the business profile successfully", async () => {
    const response = await request(app)
      .put("/api/businesses/profile")
      .set("Authorization", `Bearer ${businessToken}`)
      .send({
        name: "Updated Business",
        phone: "123456789",
        working_hours: "Mon-Fri, 9:00-17:00",
        service_category: "Repair",
        address: "Berlin",
        description: "Test business description",
      });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe("Updated Business");
    expect(response.body.phone).toBe("123456789");
    expect(response.body.password_hash).toBeUndefined();
  });

  it("should reject access without a token", async () => {
    const response = await request(app).get("/api/businesses/profile");

    expect(response.status).toBe(401);
  });

  it("should reject access when the user has a customer role", async () => {
    const customerToken = jwt.sign(
      { id: 1, role: "customer" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );

    const response = await request(app)
      .get("/api/businesses/profile")
      .set("Authorization", `Bearer ${customerToken}`);

    expect(response.status).toBe(403);
  });
});

afterAll(async () => {
  await pool.end();
});
