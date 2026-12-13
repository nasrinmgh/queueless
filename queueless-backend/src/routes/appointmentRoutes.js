const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRole = require("../middleware/authorizeRole");

// POST A REQUEST
router.post(
  "/",
  authMiddleware,
  authorizeRole("customer"),
  async (req, res) => {
    try {
      const {
        business_id,
        service_type,
        description,
        preferred_date_from,
        preferred_date_to,
      } = req.body;
      const customer_id = req.user.id;

      if (
        !business_id ||
        !service_type ||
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
          error: "Invalid business_id",
        });
      }
      console.error(error.message);
      res.status(500).json({
        error: "Server error",
      });
    }
  },
);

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

/* GET requsts with customer name & business name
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
*/
// GET CUSTOMER REQUESTS
router.get(
  "/my-requests",
  authMiddleware,
  authorizeRole("customer"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT *
   FROM appointment_requests
   WHERE customer_id = $1`,
        [req.user.id],
      );

      res.status(200).json(result.rows);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Server error" });
    }
  },
);

// GET  requests (with or without a status) for each business
router.get(
  "/business-requests",
  authMiddleware,
  authorizeRole("business"),
  async (req, res) => {
    const businessId = req.user.id;
    const status = req.query.status;

    // To validate the status
    const validStatuses = [
      "pending",
      "confirmed",
      "waitlisted",
      "rejected",
      "cancelled",
    ];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        error: "Invalid status",
      });
    }

    try {
      const result = await pool.query(
        `SELECT 
     ar.*,
     c.name AS customer_name
   FROM appointment_requests ar
   JOIN customer c ON ar.customer_id = c.id
   WHERE ar.business_id = $1
   AND ($2::TEXT IS NULL OR ar.status = $2)
   ORDER BY ar.created_at DESC`,
        [businessId, status || null],
      );

      res.json(result.rows);
    } catch (error) {
      console.error(error.message);
      res.status(500).json({
        error: "Server error",
      });
    }
  },
);

// Update a status
router.put(
  "/:id/status",
  authMiddleware,
  authorizeRole("business"),
  async (req, res) => {
    const id = Number(req.params.id); // APPOINTMENT ID
    const businessId = req.user.id;
    const { status, appointment_at } = req.body;

    // To validate the status
    const validStatuses = [
      "pending",
      "confirmed",
      "waitlisted",
      "rejected",
      "cancelled",
    ];

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Invalid appointment ID",
      });
    }

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: "Invalid status",
      });
    }

    if (
      status === "confirmed" &&
      (!appointment_at || Number.isNaN(Date.parse(appointment_at)))
    ) {
      return res.status(400).json({
        error: "A valid appointment date is required",
      });
    }

    try {
      const result = await pool.query(
        `UPDATE appointment_requests
         SET status = $1,
             appointment_at = $2,
             updated_at = NOW()
         WHERE id = $3
         AND business_id = $4
         RETURNING *`,
        [
          status,
          status === "confirmed" ? appointment_at : null,
          id,
          businessId,
        ],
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
  },
);

module.exports = router;
