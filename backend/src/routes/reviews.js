import { Router } from "express";
import { pool } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/reviews/:equipmentId
router.get("/:equipmentId", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT
         rv.review_id,
         rv.equipment_id,
         rv.user_id,
         rv.rating,
         rv.comment,
         rv.created_at,
         u.name AS user_name
       FROM equipment_reviews rv
       JOIN users u ON u.user_id = rv.user_id
       WHERE rv.equipment_id = ?
       ORDER BY rv.created_at DESC`,
      [Number(req.params.equipmentId)]
    );
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/reviews
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const equipmentId = Number(req.body?.equipment_id);
    const rating = Number(req.body?.rating);
    const comment = String(req.body?.comment || "").trim();

    if (!equipmentId) {
      return res.status(400).json({ error: "equipment_id is required" });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ error: "rating must be an integer between 1 and 5" });
    }

    const [result] = await pool.query(
      `INSERT INTO equipment_reviews (equipment_id, user_id, rating, comment)
       VALUES (?, ?, ?, ?)`,
      [equipmentId, req.user.user_id, rating, comment]
    );

    const [rows] = await pool.query(
      `SELECT
         rv.review_id,
         rv.equipment_id,
         rv.user_id,
         rv.rating,
         rv.comment,
         rv.created_at,
         u.name AS user_name
       FROM equipment_reviews rv
       JOIN users u ON u.user_id = rv.user_id
       WHERE rv.review_id = ?`,
      [result.insertId]
    );
    res.status(201).json({ data: rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
