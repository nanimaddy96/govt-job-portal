const db = require("../config/db");

console.log("🔥 STATES CONTROLLER LOADED");

// =======================================
// GET STATE BY NAME
// =======================================
exports.getStateByName = async (req, res) => {
  try {
    const { name } = req.params;

    const [rows] = await db.execute(
      "SELECT id, name FROM states WHERE LOWER(name) = LOWER(?) LIMIT 1",
      [name]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "State not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("State Fetch Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};