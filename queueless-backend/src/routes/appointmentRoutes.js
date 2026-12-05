const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

// POST A REQUEST
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      business_id,
      customer_id,
      service_type,
      description,
      preferred_date_from,
      preferred_date_to,
    } = req.body;

    if (
      !business_id ||
      !customer_id ||
      !service_type ||
      // !description ||
      !preferred_date_from ||
      !preferred_date_to
    ) {
      return res.status(400).json({
        error: "Please fill in all required fields",
      });
    }

    const result = await pool.query(
      `INSERT INTO appointment_requests
   (
     business_id,
     customer_id,
     service_type,
     description,
     preferred_date_from,
     preferred_date_to
   )
   VALUES ($1, $2, $3, $4, $5, $6)
   RETURNING *`,
      [
        business_id,
        customer_id,
        service_type,
        description,
        preferred_date_from,
        preferred_date_to,
      ],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({
        error: "Invalid customer_id or business_id",
      });
    }
    console.error(error.message);
    res.status(500).json({
      error: "Server error",
    });
  }
});

/* to get appoitments from DB
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM appointment_requests");

    res.json(result.rows);
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      error: "Server error",
    });
  }
});
*/

// GET requsts with customer name & business name
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
     ar.*,
     c.name AS customer_name,
     b.name AS business_name
   FROM appointment_requests ar
   JOIN customer c
     ON ar.customer_id = c.id
   JOIN businesses b
     ON ar.business_id = b.id
   WHERE ar.status = 'pending'`,
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      error: "Server error",
    });
  }
});

// GET pending  requests for each business
router.get("/:businessId", async (req, res) => {
  const businessId = req.params.businessId;
  const status = req.query.status;

  try {
    const result = await pool.query(
      `SELECT *
       FROM appointment_requests
       WHERE business_id = $1
       AND ($2::TEXT IS NULL OR status = $2)`,
      [businessId, status || null],
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      error: "Server error",
    });
  }
});

// Update a status
router.put("/:id/status", async (req, res) => {
  const id = req.params.id;
  const { status } = req.body;

  // To validate the status
  const validStatuses = [
    "pending",
    "confirmed",
    "waitlisted",
    "rejected",
    "cancelled",
  ];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      error: "Invalid status",
    });
  }

  try {
    const result = await pool.query(
      `
    UPDATE appointment_requests
    SET status = $1
    WHERE id = $2
    RETURNING *`,
      [status, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Appointment request not found",
      });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      error: "Server error",
    });
  }
});

module.exports = router;
