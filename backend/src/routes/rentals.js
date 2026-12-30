import { Router } from "express";
import { pool } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const RENTAL_SELECT = `
  SELECT
    r.request_id,
    r.equipment_id,
    r.requester_id,
    r.start_date,
    r.end_date,
    r.rental_duration,
    r.total_price,
    r.request_status,
    r.created_at,
    e.equipment_name,
    e.image_url AS equipment_image,
    req_u.name AS requester_name,
    req_u.email AS requester_email,
    req_u.phone AS requester_phone,
    own_u.name AS owner_name,
    own_u.email AS owner_email
  FROM rental_requests r
  JOIN equipment e ON e.equipment_id = r.equipment_id
  JOIN users req_u ON req_u.user_id = r.requester_id
  JOIN users own_u ON own_u.user_id = e.owner_id
`;

function toSqlDate(value) {
  if (!value) return new Date().toISOString().slice(0, 10);
  const str = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return null;
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, "0");
  const d = String(parsed.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// POST /api/rentals
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const b = req.body || {};
    const equipmentId = Number(b.equipment_id);
    const startDate = toSqlDate(b.start_date || b.booking_date);
    const endDate = toSqlDate(b.end_date || startDate);
    const duration = Math.max(1, Number(b.rental_duration ?? b.hours ?? 1));

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Invalid start_date or end_date" });
    }

    if (!equipmentId) {
      return res.status(400).json({ error: "equipment_id is required" });
    }
    if (endDate < startDate) {
      return res.status(400).json({ error: "end_date cannot be before start_date" });
    }

    const [eqRows] = await pool.query(
      "SELECT rental_price FROM equipment WHERE equipment_id = ?",
      [equipmentId]
    );
    if (eqRows.length === 0) {
      return res.status(404).json({ error: "Equipment not found" });
    }

    const providedTotal = Number(
      String(b.total_price ?? "").replace(/[^\d.]/g, "")
    );
    const totalPrice =
      Number.isFinite(providedTotal) && providedTotal > 0
        ? providedTotal
        : Number(eqRows[0].rental_price) * duration;

    const [result] = await pool.query(
      `INSERT INTO rental_requests
       (equipment_id, requester_id, start_date, end_date, rental_duration, total_price, request_status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [equipmentId, req.user.user_id, startDate, endDate, duration, totalPrice]
    );

    const [rows] = await pool.query(
      `${RENTAL_SELECT} WHERE r.request_id = ?`,
      [result.insertId]
    );
    res.status(201).json({ data: rows[0] });
  } catch (err) {
    next(err);
  }
});

// GET /api/rentals
router.get("/", async (req, res, next) => {
  try {
    const { owner_email, requester_email } = req.query;
    const conditions = [];
    const params = [];

    if (owner_email) {
      conditions.push("own_u.email = ?");
      params.push(String(owner_email));
    }
    if (requester_email) {
      conditions.push("req_u.email = ?");
      params.push(String(requester_email));
    }

    let sql = RENTAL_SELECT;
    if (conditions.length > 0) {
      sql += " WHERE " + conditions.join(" AND ");
    }
    sql += " ORDER BY r.created_at DESC";

    const [rows] = await pool.query(sql, params);
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/rentals/:id
router.get("/:id", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `${RENTAL_SELECT} WHERE r.request_id = ?`,
      [Number(req.params.id)]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Rental request not found" });
    }
    res.json({ data: rows[0] });
  } catch (err) {
    next(err);
  }
});

// PUT /api/rentals/:id/status
router.put("/:id/status", requireAuth, async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    const status = String(req.body?.status || req.body?.request_status || "");
    const allowed = ["pending", "accepted", "declined", "completed", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Invalid rental status" });
    }

    await conn.beginTransaction();

    const [reqRows] = await conn.query(
      "SELECT equipment_id FROM rental_requests WHERE request_id = ?",
      [id]
    );
    if (reqRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: "Rental request not found" });
    }

    await conn.query(
      "UPDATE rental_requests SET request_status = ? WHERE request_id = ?",
      [status, id]
    );

    if (status === "accepted") {
      await conn.query(
        "UPDATE equipment SET availability_status = 'rented' WHERE equipment_id = ?",
        [reqRows[0].equipment_id]
      );
    } else if (status === "completed" || status === "cancelled" || status === "declined") {
      await conn.query(
        "UPDATE equipment SET availability_status = 'available' WHERE equipment_id = ?",
        [reqRows[0].equipment_id]
      );
    }

    await conn.commit();

    const [rows] = await pool.query(
      `${RENTAL_SELECT} WHERE r.request_id = ?`,
      [id]
    );
    res.json({ data: rows[0] });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

export default router;
