import { Router } from "express";
import { pool } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const EQUIPMENT_SELECT = `
  SELECT
    e.equipment_id,
    e.owner_id,
    e.chc_id,
    e.category_id,
    e.equipment_name,
    e.description,
    e.brand,
    e.model_number,
    e.equipment_type,
    e.rental_price,
    e.price_unit,
    e.image_url,
    e.availability_status,
    e.location,
    e.created_at,
    e.updated_at,
    c.category_name,
    u.name AS owner_name,
    u.email AS owner_email,
    u.phone AS owner_phone,
    chc.centre_name AS chc_name
  FROM equipment e
  JOIN equipment_categories c ON c.category_id = e.category_id
  JOIN users u ON u.user_id = e.owner_id
  LEFT JOIN chc_centres chc ON chc.chc_id = e.chc_id
`;

// GET /api/equipment
router.get("/", async (req, res, next) => {
  try {
    const { chc_id, owner_email, category, status } = req.query;
    const conditions = [];
    const params = [];

    if (chc_id) {
      conditions.push("e.chc_id = ?");
      params.push(Number(chc_id));
    }
    if (owner_email) {
      conditions.push("u.email = ?");
      params.push(String(owner_email));
    }
    if (category) {
      conditions.push("c.category_name = ?");
      params.push(String(category));
    }
    if (status) {
      conditions.push("e.availability_status = ?");
      params.push(String(status));
    }

    let sql = EQUIPMENT_SELECT;
    if (conditions.length > 0) {
      sql += " WHERE " + conditions.join(" AND ");
    }
    sql += " ORDER BY e.created_at DESC";

    const [rows] = await pool.query(sql, params);
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/equipment/:id
router.get("/:id", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `${EQUIPMENT_SELECT} WHERE e.equipment_id = ?`,
      [Number(req.params.id)]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Equipment not found" });
    }
    res.json({ data: rows[0] });
  } catch (err) {
    next(err);
  }
});

// POST /api/equipment
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const b = req.body || {};
    const equipmentName = String(b.equipment_name || b.name || "").trim();
    if (!equipmentName) {
      return res.status(400).json({ error: "Equipment name is required" });
    }

    // Resolve category_id by ID or category name
    let categoryId = b.category_id ? Number(b.category_id) : null;
    if (!categoryId && b.category) {
      const [catRows] = await pool.query(
        "SELECT category_id FROM equipment_categories WHERE category_name = ?",
        [String(b.category)]
      );
      if (catRows.length > 0) {
        categoryId = catRows[0].category_id;
      } else {
        const [insCat] = await pool.query(
          "INSERT INTO equipment_categories (category_name) VALUES (?)",
          [String(b.category)]
        );
        categoryId = insCat.insertId;
      }
    }
    if (!categoryId) {
      categoryId = 1;
    }

    const numericPrice = Number(
      String(b.rental_price ?? b.price ?? "0").replace(/[^\d.]/g, "")
    );
    const priceUnit = ["hour", "day", "acre"].includes(b.price_unit)
      ? b.price_unit
      : "hour";
    const status = ["available", "rented", "maintenance"].includes(
      b.availability_status
    )
      ? b.availability_status
      : "available";

    const [result] = await pool.query(
      `INSERT INTO equipment
       (owner_id, chc_id, category_id, equipment_name, description, brand, model_number, equipment_type, rental_price, price_unit, image_url, availability_status, location)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.user_id,
        b.chc_id ? Number(b.chc_id) : null,
        categoryId,
        equipmentName,
        b.description || null,
        b.brand || null,
        b.model_number || null,
        b.equipment_type || b.type || null,
        Number.isFinite(numericPrice) ? numericPrice : 0,
        priceUnit,
        b.image_url || b.image || null,
        status,
        b.location || b.distance || "Nearby",
      ]
    );

    const [rows] = await pool.query(
      `${EQUIPMENT_SELECT} WHERE e.equipment_id = ?`,
      [result.insertId]
    );
    res.status(201).json({ data: rows[0] });
  } catch (err) {
    next(err);
  }
});

// PUT /api/equipment/:id
router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [existing] = await pool.query(
      "SELECT owner_id FROM equipment WHERE equipment_id = ?",
      [id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ error: "Equipment not found" });
    }
    if (
      existing[0].owner_id !== req.user.user_id &&
      req.user.role !== "Admin"
    ) {
      return res.status(403).json({ error: "Forbidden: not the owner" });
    }

    const b = req.body || {};
    const priceVal =
      b.rental_price !== undefined
        ? Number(String(b.rental_price).replace(/[^\d.]/g, ""))
        : null;

    await pool.query(
      `UPDATE equipment
       SET equipment_name = COALESCE(?, equipment_name),
           description = COALESCE(?, description),
           brand = COALESCE(?, brand),
           model_number = COALESCE(?, model_number),
           rental_price = COALESCE(?, rental_price),
           availability_status = COALESCE(?, availability_status),
           location = COALESCE(?, location),
           image_url = COALESCE(?, image_url)
       WHERE equipment_id = ?`,
      [
        b.equipment_name ?? null,
        b.description ?? null,
        b.brand ?? null,
        b.model_number ?? null,
        priceVal,
        b.availability_status ?? null,
        b.location ?? null,
        b.image_url ?? null,
        id,
      ]
    );

    const [rows] = await pool.query(
      `${EQUIPMENT_SELECT} WHERE e.equipment_id = ?`,
      [id]
    );
    res.json({ data: rows[0] });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/equipment/:id
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [existing] = await pool.query(
      "SELECT owner_id FROM equipment WHERE equipment_id = ?",
      [id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ error: "Equipment not found" });
    }
    if (
      existing[0].owner_id !== req.user.user_id &&
      req.user.role !== "Admin"
    ) {
      return res.status(403).json({ error: "Forbidden: not the owner" });
    }

    await pool.query("DELETE FROM equipment WHERE equipment_id = ?", [id]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
