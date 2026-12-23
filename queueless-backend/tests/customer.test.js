import { describe, it, expect, beforeEach, afterAll } from "vitest";
const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/config/db");

// Customer Register Test
describe("Customer Registration API", () => {
  beforeEach(async () => {
    await pool.query("DELETE FROM customer");
  });

  it("should register a customer successfully", async () => {
    const response = await request(app).post("/api/customers").send({
      name: "Test Customer",
      email: "test@example.com",
      password: "Test123456",
    });

    expect(response.status).toBe(201);
    expect(response.body.name).toBe("Test Customer");
    expect(response.body.email).toBe("test@example.com");
    expect(response.body.passwordHash).toBeUndefined();
  });

  it("should reject registration when required fields are missing", async () => {
    const response = await request(app).post("/api/customers").send({
      email: "test@example.com",
    });

    expect(response.status).toBe(400);
  });

  it("should reject an invalid email", async () => {
    const response = await request(app).post("/api/customers").send({
      name: "Test Customer",
      email: "invalid-email",
      password: "Test123456",
    });

    expect(response.status).toBe(400);
  });

  it("should reject a short password", async () => {
    const response = await request(app).post("/api/customers").send({
      name: "Test Customer",
      email: "test@example.com",
      password: "123",
    });

    expect(response.status).toBe(400);
  });

  it("should reject duplicate email registration", async () => {
    const customer = {
      name: "Test Customer",
      email: "test@example.com",
      password: "Test123456",
    };

    await request(app).post("/api/customers").send(customer);

    const response = await request(app).post("/api/customers").send(customer);

    expect(response.status).toBe(409);
  });
});

afterAll(async () => {
  await pool.end();
});

// Customer Login Tests
describe("Customer Login API", () => {
  const customer = {
    name: "Login Test",
    email: "login@example.com",
    password: "Test123456",
  };

  beforeEach(async () => {
    await pool.query("DELETE FROM customer");

    await request(app).post("/api/customers").send(customer);
  });

  it("should login successfully and return a JWT", async () => {
    const response = await request(app).post("/api/customers/login").send({
      email: customer.email,
      password: customer.password,
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.email).toBe(customer.email);
    expect(response.body.user.role).toBe("customer");
  });

  it("should reject an incorrect password", async () => {
    const response = await request(app).post("/api/customers/login").send({
      email: customer.email,
      password: "WrongPassword123",
    });

    expect(response.status).toBe(401);
  });

  it("should reject an unregistered email", async () => {
    const response = await request(app).post("/api/customers/login").send({
      email: "unknown@example.com",
      password: "Test123456",
    });

    expect(response.status).toBe(401);
  });

  it("should reject missing login fields", async () => {
    const response = await request(app).post("/api/customers/login").send({
      email: customer.email,
    });

    expect(response.status).toBe(400);
  });
});
