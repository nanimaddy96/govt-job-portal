const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET STATES BY LEVEL
router.get("/", async (req, res) => {
  try {
    const { level } = req.query;

    let sql = "SELECT id, name FROM states WHERE is_active = 1";
    const values = [];

    if (level) {
      sql += " AND level = ?";
      values.push(level);
    }

    sql += " ORDER BY name ASC";

    const [rows] = await db.execute(sql, values);
    res.json(rows);

  } catch (err) {
    console.error("States Fetch Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/by-name/:name", async (req, res) => {
  const { name } = req.params;

  try {
    const [rows] = await db.execute(
      "SELECT id FROM states WHERE name = ?",
      [name]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "State not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;