const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET CATEGORIES BY LEVEL (central/state)
router.get("/", async (req, res) => {
  try {
    const { level } = req.query;

    let sql = "SELECT id, name FROM categories WHERE is_active = 1";
    const values = [];

    if (level) {
      sql += " AND level = ?";
      values.push(level);
    }

    sql += " ORDER BY name ASC";

    const [rows] = await db.execute(sql, values);
    res.json(rows);

  } catch (err) {
    console.error("Category Fetch Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET CATEGORIES BY STATE
router.get("/by-state/:stateId", async (req, res) => {
  try {
    const { stateId } = req.params;

    const sql = `
      SELECT c.id, c.name
      FROM categories c
      JOIN state_category_map scm ON scm.category_id = c.id
      WHERE scm.state_id = ?
      AND c.is_active = 1
      ORDER BY c.name ASC
    `;

    const [rows] = await db.execute(sql, [stateId]);
    res.json(rows);

  } catch (err) {
    console.error("Categories by State Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;