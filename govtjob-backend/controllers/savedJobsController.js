const db = require("../config/db");

// ===============================
// SAVE JOB
// ===============================
// ===============================
// SAVE JOB
// ===============================
exports.saveJob = async (req, res) => {
  try {
    const userId = req.user.id;
    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({ message: "Job ID required" });
    }

    // Insert safely (no duplicate error)
    await db.execute(
      "INSERT IGNORE INTO saved_jobs (user_id, job_id) VALUES (?, ?)",
      [userId, jobId]
    );

    res.json({ message: "Saved successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// REMOVE SAVED JOB
// ===============================
exports.unsaveJob = async (req, res) => {
  try {
    const userId = req.user.id;
    const { jobId } = req.params;

    await db.execute(
      "DELETE FROM saved_jobs WHERE user_id = ? AND job_id = ?",
      [userId, jobId]
    );

    res.json({ message: "Job removed successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// GET SAVED JOBS (FULL DATA)
// ===============================
exports.getSavedJobs = async (req, res) => {
  try {
    const userId = req.user.id;

    const [rows] = await db.execute(
      `
      SELECT j.*
      FROM saved_jobs sj
      JOIN jobs j ON sj.job_id = j.id
      WHERE sj.user_id = ?
      ORDER BY j.posted_date DESC
      `,
      [userId]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};