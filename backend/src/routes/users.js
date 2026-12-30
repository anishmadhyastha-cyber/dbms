import { Router } from "express";
import { pool } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

function formatProfile(row) {
  return {
    user_id: row.user_id,
    id: String(row.user_id),
    name: row.name,
    email: row.email,
    phone: row.phone || "",
    role: row.role,
    address: row.address || "",
    chc_id: row.chc_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
    user_metadata: {
      name: row.name || "",
      phone: row.phone || "",
      address: row.address || "",
      village: row.address || "",
      role: row.role,
    },
  };
}

// GET /api/users/profile
router.get("/profile", requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE user_id = ?", [
      req.user.user_id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ user: formatProfile(rows[0]) });
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/profile
router.put("/profile", requireAuth, async (req, res, next) => {
  try {
    const body = req.body?.data || req.body || {};
    const name = body.name ?? null;
    const phone = body.phone ?? null;
    const address = body.address ?? body.village ?? null;

    await pool.query(
      `UPDATE users
       SET name = COALESCE(?, name),
           phone = COALESCE(?, phone),
           address = COALESCE(?, address)
       WHERE user_id = ?`,
      [name, phone, address, req.user.user_id]
    );

    const [rows] = await pool.query("SELECT * FROM users WHERE user_id = ?", [
      req.user.user_id,
    ]);
    res.json({ user: formatProfile(rows[0]) });
  } catch (err) {
    next(err);
  }
});

export default router;
