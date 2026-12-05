const express = require("express");
const cors = require("cors");

const app = express();
const pool = require("./config/db");
app.use(cors());
app.use(express.json());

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
