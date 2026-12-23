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

      const isValidDate = (date) => {
        if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          return false;
        }

        const parsedDate = new Date(`${date}T00:00:00.000Z`);

        return (
          !Number.isNaN(parsedDate.getTime()) &&
          parsedDate.toISOString().slice(0, 10) === date
        );
      };

      if (
        !isValidDate(preferred_date_from) ||
        !isValidDate(preferred_date_to)
      ) {
        return res.status(400).json({
          error: "Invalid date format",
        });
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const startDate = new Date(`${preferred_date_from}T00:00:00`);
      const endDate = new Date(`${preferred_date_to}T00:00:00`);

      if (startDate < today) {
        return res.status(400).json({
          error: "Preferred start date cannot be in the past",
        });
      }

      if (endDate < startDate) {
        return res.status(400).json({
          error: "Preferred end date must be on or after the start date",
        });
      }

      if (
        typeof service_type !== "string" ||
        !service_type.trim() ||
        service_type.length > 100
      ) {
        return res
          .status(400)
          .json({ error: "Service type is required (max 100 characters)" });
      }

      if (description != null && typeof description !== "string") {
        return res.status(400).json({ error: "Description must be text" });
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

// GET CUSTOMER REQUESTS
router.get(
  "/my-requests",
  authMiddleware,
  authorizeRole("customer"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT
          ar.*,
          b.name AS business_name,
          b.address AS business_address
         FROM appointment_requests ar
         JOIN businesses b ON ar.business_id = b.id
         WHERE ar.customer_id = $1
         ORDER BY ar.created_at DESC`,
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

    const allowedTransitions = {
      pending: ["confirmed", "waitlisted", "rejected"],
      waitlisted: ["confirmed", "rejected"],
      confirmed: [],
      rejected: [],
      cancelled: [],
    };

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
      // Get the current status of the request
      const currentRequest = await pool.query(
        `SELECT
     status,
     TO_CHAR(preferred_date_from, 'YYYY-MM-DD') AS preferred_date_from,
     TO_CHAR(preferred_date_to, 'YYYY-MM-DD') AS preferred_date_to
   FROM appointment_requests
   WHERE id = $1 AND business_id = $2`,
        [id, businessId],
      );

      if (currentRequest.rows.length === 0) {
        return res.status(404).json({
          error: "Appointment request not found",
        });
      }

      const currentStatus = currentRequest.rows[0].status;

      // Check whether the status transition is allowed
      if (!allowedTransitions[currentStatus].includes(status)) {
        return res.status(400).json({
          error: `Cannot change status from ${currentStatus} to ${status}`,
        });
      }
      // Check whether the assigned appointment date is within the preferred range
      if (status === "confirmed") {
        const assignedDate = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Europe/Berlin",
        }).format(new Date(appointment_at));

        const { preferred_date_from, preferred_date_to } =
          currentRequest.rows[0];

        if (
          assignedDate < preferred_date_from ||
          assignedDate > preferred_date_to
        ) {
          return res.status(400).json({
            error:
              "Appointment date must be within the customer's preferred date range",
          });
        }
      }

      const result = await pool.query(
        `UPDATE appointment_requests
         SET status = $1,
             appointment_at = $2,
             updated_at = NOW()
         WHERE id = $3
         AND business_id = $4
         AND status <> 'cancelled'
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

// CANCEL A REQUEST
router.put(
  "/:id/cancel",
  authMiddleware,
  authorizeRole("customer"),
  async (req, res) => {
    const customerId = req.user.id;
    const requestId = Number(req.params.id);

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({
        error: "Invalid appointment ID",
      });
    }

    try {
      const result = await pool.query(
        `UPDATE appointment_requests
         SET status = 'cancelled',
             updated_at = NOW()
         WHERE id = $1
           AND customer_id = $2
           AND status IN ('pending', 'confirmed', 'waitlisted')
         RETURNING *`,
        [requestId, customerId],
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          error: "Request not found or cannot be cancelled.",
        });
      }

      res.status(200).json({
        message: "Request cancelled successfully.",
        request: result.rows[0],
      });
    } catch (error) {
      console.error(error.message);
      res.status(500).json({
        error: "Server error",
      });
    }
  },
);
module.exports = router;
