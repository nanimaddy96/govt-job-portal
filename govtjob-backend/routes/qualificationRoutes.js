const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/", async (req, res) => {
  try {
    const { level } = req.query;

    let sql = `
      SELECT DISTINCT qualification_required
      FROM jobs
      WHERE status = 'active'
    `;

    const values = [];

    if (level) {
      sql += " AND level = ?";
      values.push(level);
    }

    sql += " ORDER BY qualification_required ASC";

    const [rows] = await db.execute(sql, values);

    const qualifications = rows
      .map(r => r.qualification_required)
      .filter(Boolean);

    res.json(qualifications);

  } catch (err) {
    console.error("Qualification Fetch Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;