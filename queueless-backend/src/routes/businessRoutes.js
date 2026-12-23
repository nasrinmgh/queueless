const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const authorizeRole = require("../middleware/authorizeRole");
const authMiddleware = require("../middleware/authMiddleware");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// GET all businesses
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, service_category, address, description, working_hours FROM businesses`,
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Server error" });
  }
});

// POST - Register a business
router.post("/", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        error: "Name, email and password are required",
      });
    }

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        error: "Please enter a valid name",
      });
    }

    if (typeof email !== "string") {
      return res.status(400).json({
        error: "Invalid email format",
      });
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        error: "Invalid email format",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        error:
          "Password must be at least 8 characters and no more than 72 bytes",
      });
    }

    const existing = await pool.query(
      `SELECT 1 FROM customer WHERE LOWER(email) = $1
   UNION ALL
   SELECT 1 FROM businesses WHERE LOWER(email) = $1
   LIMIT 1`,
      [normalizedEmail],
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO businesses (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [normalizedName, normalizedEmail, passwordHash],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        error: "Email already registered",
      });
    }

    res.status(500).json({ error: "Server error" });
  }
});

// POST - Business Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({
      error: "Email and password are required",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!emailRegex.test(normalizedEmail)) {
    return res.status(400).json({
      error: "Invalid email format",
    });
  }

  try {
    const result = await pool.query(
      `SELECT id, name, email, password_hash
       FROM businesses
       WHERE email = $1`,
      [normalizedEmail],
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    const businessOwner = result.rows[0];

    const isPasswordValid = await bcrypt.compare(
      password,
      businessOwner.password_hash,
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      { id: businessOwner.id, role: "business" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );

    res.json({
      token,
      user: {
        id: businessOwner.id,
        name: businessOwner.name,
        email: businessOwner.email,
        role: "business",
      },
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      error: "Server error",
    });
  }
});

// PUT MORE INFOS FROM BUSINESS PROFILE

router.put(
  "/profile",
  authMiddleware,
  authorizeRole("business"),
  async (req, res) => {
    const businessId = req.user.id;

    const {
      name,
      phone,
      working_hours,
      service_category,
      address,
      description,
    } = req.body;

    if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
      return res
        .status(400)
        .json({ error: "Business name is required (max 100 characters)" });
    }

    try {
      const result = await pool.query(
        `UPDATE businesses
         SET
         name = $1,
           phone = $2,
           working_hours = $3,
           service_category = $4,
           address = $5,
           description = $6
         WHERE id = $7
         RETURNING id, name, email, phone, working_hours,
          service_category, address, description, created_at`,
        [
          name,
          phone,
          working_hours,
          service_category,
          address,
          description,
          businessId,
        ],
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          error: "Business not found",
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

// TO GET THE BUSINESS PROFILE INFO BY LOGGING IN

router.get(
  "/profile",
  authMiddleware,
  authorizeRole("business"),
  async (req, res) => {
    const businessId = req.user.id;

    try {
      const result = await pool.query(
        `SELECT
          id,
          name,
          email,
          phone,
          working_hours,
          service_category,
          address,
          description
        FROM businesses
        WHERE id = $1`,
        [businessId],
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          error: "Business not found",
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
