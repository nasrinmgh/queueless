/**
 * Idempotent demo seed for QueueLess.
 *
 * Creates (only if missing) the public demo business and customer accounts,
 * then adds fictional appointment requests between them. Existing rows,
 * accounts, passwords, profiles, and request statuses are never overwritten.
 *
 * Usage (from queueless-backend):
 *   npm run seed:demo
 *
 * Uses the same environment configuration as the backend (DATABASE_URL or
 * DB_USER / DB_HOST / DB_NAME / DB_PASSWORD / DB_PORT).
 */

const path = require("path");
const bcrypt = require("bcrypt");

// Load the backend .env regardless of the current working directory.
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const pool = require("../src/config/db");

const DEMO_BUSINESS = {
  name: "Northside Repair & Tailoring Studio",
  email: "business@queueless.demo",
  password: "Business@Demo123",
  phone: "+49 30 5550142",
  working_hours: "Mon-Fri 09:00-18:00, Sat 10:00-14:00",
  service_category: "Tailoring & Repairs",
  address: "14 Lindenstrasse, 10969 Berlin",
  description:
    "A small neighbourhood studio for clothing alterations, suit fittings, and careful repairs.",
};

const DEMO_CUSTOMER = {
  name: "Clara Lindqvist",
  email: "customer@queueless.demo",
  password: "Customer@Demo123",
};

// Offsets are relative to the day the seed is first run so the sample
// appointments remain in the future. Existing sample rows are matched by
// business, customer, service, and description, so re-running this script
// never resets or duplicates demo data.
const SAMPLE_REQUESTS = [
  {
    service_type: "Bridal Alteration Consultation",
    description:
      "I would like to discuss hemming and taking in a floor-length wedding dress before the ceremony.",
    fromOffset: 5,
    toOffset: 12,
    status: "pending",
    submittedDaysAgo: 1,
  },
  {
    service_type: "Coat Sleeve Shortening",
    description:
      "Wool winter coat with sleeves about 4 cm too long. Is it possible to keep the original cuff buttons?",
    fromOffset: 8,
    toOffset: 16,
    status: "pending",
    submittedDaysAgo: 2,
  },
  {
    service_type: "Suit Fitting",
    description:
      "Navy two-piece suit needs the waist taken in and trousers hemmed for a wedding next month.",
    fromOffset: 10,
    toOffset: 14,
    status: "confirmed",
    appointmentOffset: 11,
    appointmentTime: "09:30",
    submittedDaysAgo: 5,
  },
  {
    service_type: "Trouser Hemming",
    description:
      "Three pairs of linen trousers to hem. I am flexible on the exact appointment time.",
    fromOffset: 15,
    toOffset: 22,
    status: "confirmed",
    appointmentOffset: 17,
    appointmentTime: "13:30",
    submittedDaysAgo: 6,
  },
  {
    service_type: "Evening Dress Alteration",
    description:
      "Silk evening dress needs the straps shortened and a small tear near the side seam repaired.",
    fromOffset: 18,
    toOffset: 28,
    status: "waitlisted",
    submittedDaysAgo: 3,
  },
  {
    service_type: "Leather Jacket Restoration",
    description:
      "Vintage leather jacket with a worn cuff and a broken zipper pull. Happy to hear what is possible.",
    fromOffset: 3,
    toOffset: 7,
    status: "rejected",
    submittedDaysAgo: 9,
  },
];

function addDaysToToday(offset) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date;
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function formatAppointment(date, time) {
  return `${formatDate(date)}T${time}:00.000Z`;
}

async function ensureBusiness(client) {
  const passwordHash = await bcrypt.hash(DEMO_BUSINESS.password, 10);

  const inserted = await client.query(
    `INSERT INTO businesses
       (name, email, password_hash, phone, working_hours, service_category, address, description)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (email) DO NOTHING
     RETURNING id`,
    [
      DEMO_BUSINESS.name,
      DEMO_BUSINESS.email,
      passwordHash,
      DEMO_BUSINESS.phone,
      DEMO_BUSINESS.working_hours,
      DEMO_BUSINESS.service_category,
      DEMO_BUSINESS.address,
      DEMO_BUSINESS.description,
    ],
  );

  if (inserted.rows[0]) {
    return { id: inserted.rows[0].id, created: true };
  }

  const existing = await client.query(
    `SELECT id FROM businesses WHERE email = $1`,
    [DEMO_BUSINESS.email],
  );

  return { id: existing.rows[0].id, created: false };
}

async function ensureCustomer(client) {
  const passwordHash = await bcrypt.hash(DEMO_CUSTOMER.password, 10);

  const inserted = await client.query(
    `INSERT INTO customer (name, email, "passwordHash")
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING
     RETURNING id`,
    [DEMO_CUSTOMER.name, DEMO_CUSTOMER.email, passwordHash],
  );

  if (inserted.rows[0]) {
    return { id: inserted.rows[0].id, created: true };
  }

  const existing = await client.query(
    `SELECT id FROM customer WHERE email = $1`,
    [DEMO_CUSTOMER.email],
  );

  return { id: existing.rows[0].id, created: false };
}

async function seedSampleRequests(client, businessId, customerId) {
  let inserted = 0;
  let skipped = 0;

  for (const sample of SAMPLE_REQUESTS) {
    const existing = await client.query(
      `SELECT id
       FROM appointment_requests
       WHERE business_id = $1
         AND customer_id = $2
         AND service_type = $3
         AND description = $4
       LIMIT 1`,
      [
        businessId,
        customerId,
        sample.service_type,
        sample.description,
      ],
    );

    if (existing.rows.length > 0) {
      skipped += 1;
      continue;
    }

    const preferredFrom = addDaysToToday(sample.fromOffset);
    const preferredTo = addDaysToToday(sample.toOffset);
    const appointmentAt = sample.appointmentOffset
      ? formatAppointment(
          addDaysToToday(sample.appointmentOffset),
          sample.appointmentTime,
        )
      : null;
    const createdAt = new Date(
      Date.now() - sample.submittedDaysAgo * 24 * 60 * 60 * 1000,
    );

    await client.query(
      `INSERT INTO appointment_requests
         (business_id, customer_id, service_type, description,
          preferred_date_from, preferred_date_to, status,
          appointment_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $9)`,
      [
        businessId,
        customerId,
        sample.service_type,
        sample.description,
        formatDate(preferredFrom),
        formatDate(preferredTo),
        sample.status,
        appointmentAt,
        createdAt,
      ],
    );

    inserted += 1;
  }

  return { inserted, skipped };
}

async function main() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const business = await ensureBusiness(client);
    const customer = await ensureCustomer(client);
    const requests = await seedSampleRequests(
      client,
      business.id,
      customer.id,
    );

    await client.query("COMMIT");

    console.log(
      `Demo business: ${DEMO_BUSINESS.email} (id ${business.id}) - ${
        business.created ? "created" : "already existed"
      }`,
    );
    console.log(
      `Demo customer: ${DEMO_CUSTOMER.email} (id ${customer.id}) - ${
        customer.created ? "created" : "already existed"
      }`,
    );
    console.log(
      `Demo appointment requests: ${requests.inserted} inserted, ${requests.skipped} already existed`,
    );
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Demo seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
