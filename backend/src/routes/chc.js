import { Router } from "express";
import { pool } from "../config/db.js";

const router = Router();

// GET /api/chc
router.get("/", async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM chc_centres ORDER BY centre_name ASC"
    );
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/chc/:id
router.get("/:id", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM chc_centres WHERE chc_id = ?",
      [Number(req.params.id)]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "CHC centre not found" });
    }
    res.json({ data: rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
