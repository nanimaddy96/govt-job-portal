const db = require("../config/db");

// APPLY JOB
// APPLY JOB (ENTERPRISE SECURE)
exports.applyJob = async (req, res) => {
  try {
    const userId = req.user.id;
    const { jobId } = req.body;

    // 🔐 1️⃣ Check Profile Completion
    const [[user]] = await db.execute(
      "SELECT profile_completed FROM users WHERE id = ?",
      [userId]
    );

    if (!user || user.profile_completed !== 1) {
      return res.status(400).json({
        message: "Complete your profile before applying for jobs.",
      });
    }

    // 🔁 2️⃣ Prevent Duplicate Application
    const [[existing]] = await db.execute(
      "SELECT id FROM applications WHERE user_id = ? AND job_id = ?",
      [userId, jobId]
    );

    if (existing) {
      return res.status(400).json({
        message: "You have already applied for this job.",
      });
    }

    // ✅ 3️⃣ Insert Application
    await db.execute(
      "INSERT INTO applications (id, user_id, job_id, status, applied_at) VALUES (UUID(), ?, ?, 'APPLIED', NOW())",
      [userId, jobId]
    );

    // 🔔 4️⃣ Create Notification
    await db.execute(
      `INSERT INTO notifications (id, user_id, title, message, type)
       VALUES (UUID(), ?, ?, ?, ?)`,
      [
        userId,
        "Application Submitted",
        "You successfully applied for a job.",
        "application"
      ]
    );

    res.json({ message: "Applied successfully" });

  } catch (err) {
    console.error("Apply Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET FULL APPLIED JOBS WITH DETAILS
exports.getAppliedJobs = async (req, res) => {
  try {
    const userId = req.user.id;

    const [rows] = await db.execute(
      `
      SELECT 
        a.id,
        a.job_id,
        a.status,
        a.applied_at,
        j.title,
        j.organization,
        j.salary_range,
        j.last_date,
        s.name AS state_name
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      LEFT JOIN states s ON j.state_id = s.id
      WHERE a.user_id = ?
      ORDER BY a.applied_at DESC
      `,
      [userId]
    );

    res.json(rows);

  } catch (err) {
    console.error("Get Applied Jobs Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// WITHDRAW APPLICATION
exports.deleteApplication = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    await db.execute(
      "DELETE FROM applications WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    // 🔔 Create notification for withdrawal
    await db.execute(
      `INSERT INTO notifications (id, user_id, title, message, type)
       VALUES (UUID(), ?, ?, ?, ?)`,
      [
        userId,
        "Application Withdrawn",
        "You have withdrawn your job application.",
        "application"
      ]
    );

    res.json({ message: "Application withdrawn" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// ADMIN: GET ALL APPLICATIONS
// ===============================
exports.getAllApplicationsForAdmin = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const [rows] = await db.execute(`
      SELECT 
        a.id,
        a.status,
        a.applied_at,
        u.full_name,
        u.email,
        j.title AS job_title,
        j.organization
      FROM applications a
      JOIN users u ON a.user_id = u.id
      JOIN jobs j ON a.job_id = j.id
      ORDER BY a.applied_at DESC
    `);

    res.json(rows);

  } catch (err) {
    console.error("Admin Applications Fetch Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// ===============================
// ADMIN: UPDATE APPLICATION STATUS
// ===============================
exports.updateApplicationStatus = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { id } = req.params;
    const { status } = req.body;

    await db.execute(
      "UPDATE applications SET status = ? WHERE id = ?",
      [status, id]
    );

    // Get user_id for notification
    const [[application]] = await db.execute(
      "SELECT user_id FROM applications WHERE id = ?",
      [id]
    );

    if (application) {
      await db.execute(
        `INSERT INTO notifications (id, user_id, message)
         VALUES (UUID(), ?, ?)`,
        [
          application.user_id,
          `Your application status has been updated to ${status}.`
        ]
      );
    }

    res.json({ message: "Application status updated" });

  } catch (err) {
    console.error("Admin Update Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};