const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const app = express();
app.set("trust proxy", 1);

// Only this frontend may call the API from a browser
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

// Block an IP after 10 failed logins in 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  skip: () => process.env.NODE_ENV === "test",
  message: {
    error: "Too many login attempts. Please try again in 15 minutes.",
  },
});

app.use(["/api/businesses/login", "/api/customers/login"], loginLimiter);

const businessRoutes = require("./routes/businessRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const customerRoutes = require("./routes/customerRoutes");

app.get("/api", (req, res) => {
  res.json({
    message: "Welcome to QueueLess API",
  });
});

app.use("/api/businesses", businessRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/customers", customerRoutes);

module.exports = app;
