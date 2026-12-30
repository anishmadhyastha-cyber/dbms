import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../config/db.js";
import { requireAuth, signToken } from "../middleware/auth.js";

const router = Router();

function formatUser(row) {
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

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const body = req.body || {};
    const meta = body.data || body.options?.data || {};
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const name = String(body.name || meta.name || email.split("@")[0] || "").trim();
    const phone = body.phone || meta.phone || null;
    const address = body.address || meta.address || meta.village || null;
    const role = ["Farmer", "Equipment Owner", "Admin"].includes(body.role)
      ? body.role
      : "Farmer";
    const chcId = body.chc_id ? Number(body.chc_id) : null;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const [existing] = await pool.query(
      "SELECT user_id FROM users WHERE email = ?",
      [email]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO users (name, email, phone, password_hash, role, address, chc_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, email, phone, passwordHash, role, address, chcId]
    );

    const [rows] = await pool.query("SELECT * FROM users WHERE user_id = ?", [
      result.insertId,
    ]);
    const user = formatUser(rows[0]);
    const token = signToken(rows[0]);

    res.status(201).json({ user, token });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, rows[0].password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = formatUser(rows[0]);
    const token = signToken(rows[0]);

    res.json({ user, token });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE user_id = ?", [
      req.user.user_id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ user: formatUser(rows[0]) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
router.post("/logout", (_req, res) => {
  res.json({ ok: true, message: "Logged out successfully" });
});

export default router;
