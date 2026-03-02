const db = require("../config/db");
// ===============================
// SMART ENTERPRISE TREND HELPER
// ===============================
const calculateTrend = (thisWeek, lastWeek) => {
  // If no data both weeks
  if (lastWeek === 0 && thisWeek === 0) return 0;

  // If new data appears
  if (lastWeek === 0 && thisWeek > 0) return "NEW";

  const diff = thisWeek - lastWeek;
  const percentage = (diff / lastWeek) * 100;

  // Ignore micro fluctuations (<5%)
  if (Math.abs(percentage) < 5) return 0;

  return Number(percentage.toFixed(1));
};

// ===============================
// DASHBOARD STATS + ANALYTICS
// ===============================

// ===============================
// DASHBOARD STATS + ANALYTICS
// ===============================
exports.getDashboardStats = async (req, res, next) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const stats = {};

    // ===============================
    // BASIC TOTALS
    // ===============================
    const [[users]] = await db.execute("SELECT COUNT(*) as total FROM users");
    const [[jobs]] = await db.execute("SELECT COUNT(*) as total FROM jobs");
    const [[apps]] = await db.execute("SELECT COUNT(*) as total FROM applications");

    stats.totalUsers = users.total;
    stats.totalJobs = jobs.total;
    stats.totalApplications = apps.total;

    // ===============================
    // USERS WEEKLY TREND
    // ===============================
    const [[usersThisWeek]] = await db.execute(`
      SELECT COUNT(*) as total
      FROM users
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    `);

    const [[usersLastWeek]] = await db.execute(`
      SELECT COUNT(*) as total
      FROM users
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)
      AND created_at < DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    `);

    stats.usersTrend = calculateTrend(
  usersThisWeek.total,
  usersLastWeek.total
);

    // ===============================
    // VERIFIED USERS
    // ===============================
    const [[verifiedUsers]] = await db.execute(
      "SELECT COUNT(*) as total FROM users WHERE verification_status = 'VERIFIED'"
    );

    stats.verifiedUsers = verifiedUsers.total;

    const [[verifiedThisWeek]] = await db.execute(`
      SELECT COUNT(*) as total
      FROM users
      WHERE verification_status = 'VERIFIED'
      AND created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    `);

    const [[verifiedLastWeek]] = await db.execute(`
      SELECT COUNT(*) as total
      FROM users
      WHERE verification_status = 'VERIFIED'
      AND created_at >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)
      AND created_at < DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    `);

    stats.verifiedTrend = calculateTrend(
  verifiedThisWeek.total,
  verifiedLastWeek.total
);

    // ===============================
    // PENDING USERS
    // ===============================
    const [[pendingUsers]] = await db.execute(
      "SELECT COUNT(*) as total FROM users WHERE verification_status = 'PENDING'"
    );

    stats.pendingUsers = pendingUsers.total;

    const [[pendingUsersThisWeek]] = await db.execute(`
      SELECT COUNT(*) as total
      FROM users
      WHERE verification_status = 'PENDING'
      AND created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    `);

    const [[pendingUsersLastWeek]] = await db.execute(`
      SELECT COUNT(*) as total
      FROM users
      WHERE verification_status = 'PENDING'
      AND created_at >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)
      AND created_at < DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    `);

    
stats.pendingUsersTrend = calculateTrend(
pendingUsersThisWeek.total,
pendingUsersLastWeek.total
);


    // ===============================
    // JOB STATUS COUNTS
    // ===============================
    const [[activeJobs]] = await db.execute(
      "SELECT COUNT(*) as total FROM jobs WHERE status = 'active'"
    );

    const [[rejectedJobs]] = await db.execute(
      "SELECT COUNT(*) as total FROM jobs WHERE status = 'REJECTED'"
    );

    const [[pendingJobs]] = await db.execute(
      "SELECT COUNT(*) as total FROM jobs WHERE status = 'PENDING'"
    );

    stats.activeJobs = activeJobs.total;
    stats.rejectedJobs = rejectedJobs.total;
    stats.pendingJobs = pendingJobs.total;

    // ===============================
    // JOBS WEEKLY TREND
    // ===============================
    const [[jobsThisWeek]] = await db.execute(`
      SELECT COUNT(*) as total
      FROM jobs
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    `);

    const [[jobsLastWeek]] = await db.execute(`
      SELECT COUNT(*) as total
      FROM jobs
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)
      AND created_at < DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    `);

      stats.jobsTrend = calculateTrend(
jobsThisWeek.total,
jobsLastWeek.total
);


    // ===============================
    // APPLICATIONS LAST 7 DAYS
    // ===============================
    const [applicationsRaw] = await db.execute(`
      SELECT DATE(applied_at) as date, COUNT(*) as count
      FROM applications
      WHERE applied_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY DATE(applied_at)
      ORDER BY date ASC
    `);

    const last7Days = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);

      const formatted = d.toISOString().split("T")[0];

      const found = applicationsRaw.find(
        (a) => a.date.toISOString().split("T")[0] === formatted
      );

      last7Days.push({
        date: formatted,
        count: found ? found.count : 0,
      });
    }

    stats.applicationsPerDay = last7Days;

    // ===============================
    // APPLICATION TREND
    // ===============================
    const thisWeekTotal = last7Days.reduce((sum, d) => sum + d.count, 0);

    const [[lastWeekApps]] = await db.execute(`
      SELECT COUNT(*) as total
      FROM applications
      WHERE applied_at >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)
      AND applied_at < DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    `);

    stats.applicationsTrend = calculateTrend(
thisWeekTotal,
lastWeekApps.total
);


    res.json(stats);

  } catch (err) {
    next(err);
  }
};


// PENDING JOBS WEEKLY TREND



// ===============================
// GET USERS WITH SEARCH + FILTER
// ===============================
exports.getAllUsersForReview = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { search = "", status = "" } = req.query;

    let query = `
      SELECT 
  u.id,
  u.full_name,
  u.email,
  u.verification_status,
  u.verification_remarks,
  u.verified_by,          -- ✅ ADD
  u.verified_at,          -- ✅ ADD
  u.created_at,
  up.state,
  ud.aadhaar_doc,
  ud.caste_certificate,
  ud.disability_certificate,
  ud.signature
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      LEFT JOIN user_documents ud ON u.id = ud.user_id
      WHERE u.profile_completed = 1
    `;

    const values = [];

    // SEARCH
    if (search) {
      query += " AND (u.full_name LIKE ? OR u.email LIKE ?)";
      values.push(`%${search}%`, `%${search}%`);
    }

    // FILTER BY STATUS
    if (status) {
      query += " AND u.verification_status = ?";
      values.push(status);
    }

    // ORDER AT THE END (IMPORTANT)
    query += " ORDER BY u.created_at ASC";

    const [users] = await db.execute(query, values);

    res.json(users);

  } catch (err) {
    console.error("Admin User Fetch Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// ===============================
// VERIFY USER
// ===============================
exports.verifyUserProfile = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { userId } = req.params;

    await db.execute(
  `
  UPDATE users
  SET 
    verification_status = 'VERIFIED',
    verification_remarks = NULL,
    is_profile_verified = 1,
    verified_at = NOW(),
    verified_by = ?
  WHERE id = ?
  `,
      [
  req.user.email || "newuser@example.com",
  userId
]
);
const ip =
  req.headers["x-forwarded-for"]?.split(",")[0] ||
  req.socket.remoteAddress;

await db.execute(
  `
  INSERT INTO audit_logs
  (id, admin_id, admin_email, action, target_user_id, ip_address)
  VALUES (UUID(), ?, ?, ?, ?, ?)
  `,
  [
    req.user.id,
    req.user.email,
    "VERIFIED_USER",
    userId,
    ip
  ]
);

    await db.execute(
  `INSERT INTO notifications (id, user_id, title, message, type)
   VALUES (UUID(), ?, ?, ?, ?)`,
  [
    userId,
    "Profile Verified ✅",
    "Congratulations! Your profile has been verified by the admin.",
    "profile"
  ]
);
// ===============================
// ADMIN NOTIFICATION
// ===============================

// Get approved user's name
const [[approvedUser]] = await db.execute(
  "SELECT full_name FROM users WHERE id = ?",
  [userId]
);

if (approvedUser) {
  await db.execute(
    `INSERT INTO notifications (id, user_id, title, message, type)
     VALUES (UUID(), ?, ?, ?, ?)`,
    [
      req.user.id,  // admin id
      "User Approved",
      `You approved user ${approvedUser.full_name} successfully.`,
      "admin"
    ]
  );
}


    res.json({ message: "User verified successfully" });

  } catch (err) {
    console.error("Verify Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// ===============================
// REJECT USER
// ===============================
exports.rejectUserProfile = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { userId } = req.params;
    const { remarks } = req.body;

    await db.execute(
      `
      UPDATE users
      SET 
        verification_status = 'ON_HOLD',
        verification_remarks = ?,
        is_profile_verified = 0
      WHERE id = ?
      `,
      [remarks, userId]
    );
    const ip =
  req.headers["x-forwarded-for"]?.split(",")[0] ||
  req.socket.remoteAddress;

await db.execute(
  `
  INSERT INTO audit_logs
  (id, admin_id, admin_email, action, target_user_id, ip_address)
  VALUES (UUID(), ?, ?, ?, ?, ?)
  `,
  [
    req.user.id,
    req.user.email,
    "REJECTED_USER",
    userId,
    ip
  ]
);

    await db.execute(
      `
      INSERT INTO notifications (id, user_id, message)
      VALUES (UUID(), ?, ?)
      `,
      [userId, `Your profile was rejected. Remarks: ${remarks}`]
    );
    // ===============================
// ADMIN NOTIFICATION (REJECT)
// ===============================
const [[rejectedUser]] = await db.execute(
  "SELECT full_name FROM users WHERE id = ?",
  [userId]
);

if (rejectedUser) {
  await db.execute(
    `INSERT INTO notifications (id, user_id, title, message, type)
     VALUES (UUID(), ?, ?, ?, ?)`,
    [
      req.user.id,
      "User Rejected",
      `You rejected user ${rejectedUser.full_name}.`,
      "admin"
    ]
  );
}
    
    res.json({ message: "User rejected successfully" });

  } catch (err) {
    console.error("Reject Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
// ===============================
// RE-VERIFY USER (ADMIN)
// ===============================
exports.reverifyUserProfile = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { userId } = req.params;

    await db.execute(
      `
      UPDATE users
      SET 
        verification_status = 'PENDING',
        verification_remarks = 'Profile moved back for re-verification',
        is_profile_verified = 0,
        verified_at = NULL,
        verified_by = NULL
      WHERE id = ?
      `,
      [userId]
    );

    const ip =
      req.headers["x-forwarded-for"]?.split(",")[0] ||
      req.socket.remoteAddress;

    await db.execute(
      `
      INSERT INTO audit_logs
      (id, admin_id, admin_email, action, target_user_id, ip_address)
      VALUES (UUID(), ?, ?, ?, ?, ?)
      `,
      [
        req.user.id,
        req.user.email,
        "REVERIFY_USER",
        userId,
        ip
      ]
    );

    await db.execute(
      `
      INSERT INTO notifications (id, user_id, title, message, type)
      VALUES (UUID(), ?, ?, ?, ?)
      `,
      [
        userId,
        "Profile Under Re-Verification 🔄",
        "Your profile has been moved back for re-verification by admin.",
        "profile"
      ]
    );

    res.json({ message: "User moved back to pending successfully" });

  } catch (err) {
    console.error("Reverify Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// GET FULL USER PROFILE (ADMIN)
// ===============================
exports.getUserFullProfile = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { userId } = req.params;

    const [[user]] = await db.execute(
      "SELECT id, full_name, email, verification_status, verification_remarks FROM users WHERE id = ?",
      [userId]
    );

    const [[personal]] = await db.execute(
      "SELECT * FROM user_profiles WHERE user_id = ?",
      [userId]
    );

    const [education] = await db.execute(
      "SELECT * FROM education_details WHERE user_id = ? ORDER BY year_of_passing DESC",
      [userId]
    );

    const [experience] = await db.execute(
      "SELECT * FROM experience_details WHERE user_id = ? ORDER BY start_date DESC",
      [userId]
    );

    const [[documents]] = await db.execute(
      "SELECT * FROM user_documents WHERE user_id = ?",
      [userId]
    );

    res.json({
      user,
      personal,
      education,
      experience,
      documents
    });

  } catch (err) {
    console.error("Admin View Profile Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// ===============================
// GET JOBS (ADMIN - FILTER SUPPORT)
// ===============================
// ===============================
// GET JOBS (ADMIN - FILTER + SEARCH + PAGINATION)
// ===============================
exports.getJobsForAdmin = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const {
      status = "ALL",
      level,
      stateId,
      categoryId,
      search = "",
      page = 1,
      limit = 10
    } = req.query;

    const pageNumber = parseInt(page);
    const pageSize = parseInt(limit);
    const offset = (pageNumber - 1) * pageSize;

    let baseQuery = `
      FROM jobs j
      LEFT JOIN states s ON j.state_id = s.id
      LEFT JOIN categories c ON j.category_id = c.id
      WHERE 1=1
    `;

    const values = [];

    // Status
    if (status !== "ALL") {
      baseQuery += " AND j.status = ?";
      values.push(status);
    }

    // Level
    if (level) {
      baseQuery += " AND s.level = ?";
      values.push(level);
    }

    // State
    if (stateId) {
      baseQuery += " AND j.state_id = ?";
      values.push(parseInt(stateId));
    }

    // Category
    if (categoryId) {
      baseQuery += " AND j.category_id = ?";
      values.push(parseInt(categoryId));
    }

    // Search
    if (search.trim() !== "") {
      baseQuery += `
        AND (
          j.title LIKE ?
          OR j.organization LIKE ?
        )
      `;
      const keyword = `%${search}%`;
      values.push(keyword, keyword);
    }

    // Total Count
    const countSql = `SELECT COUNT(*) as total ${baseQuery}`;
    const [countResult] = await db.execute(countSql, values);
    const totalJobs = countResult[0].total;
    const totalPages = Math.ceil(totalJobs / pageSize);

    // Final Query
    const finalSql = `
      SELECT 
        j.*,
        s.name AS state_name,
        c.name AS category_name
      ${baseQuery}
      ORDER BY j.created_at DESC
      LIMIT ${pageSize} OFFSET ${offset}
    `;

    const [jobs] = await db.execute(finalSql, values);

    res.json({
      jobs,
      currentPage: pageNumber,
      totalPages,
      totalJobs
    });

  } catch (err) {
    console.error("Admin Jobs Fetch Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// ===============================
// APPROVE JOB
// ===============================
exports.approveJob = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { jobId } = req.params;

    await db.execute(
      `
      UPDATE jobs
      SET status = 'active'
      WHERE id = ?
      `,
      [jobId]
    );

    res.json({ message: "Job approved successfully" });

  } catch (err) {
    console.error("Approve Job Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// ===============================
// REJECT JOB
// ===============================
exports.holdJob = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { jobId } = req.params;

    await db.execute(
      `
      UPDATE jobs
      SET status = 'REJECTED'
      WHERE id = ?
      `,
      [jobId]
    );

    res.json({ message: "Job rejected successfully" });

  } catch (err) {
    console.error("Reject Job Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getPublicStats = async (req, res) => {
  try {
    const [[jobs]] = await db.execute("SELECT COUNT(*) as total FROM jobs");
    const [[users]] = await db.execute("SELECT COUNT(*) as total FROM users");
    const [[apps]] = await db.execute("SELECT COUNT(*) as total FROM applications");

    res.json({
      totalJobs: jobs.total,
      totalUsers: users.total,
      totalApplications: apps.total,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET ALL USERS (Admin)
exports.getAllUsers = (req, res) => {
  const db = require("../config/db");

  const sql = `
    SELECT id, full_name, email, status, is_verified, created_at
    FROM users
    ORDER BY created_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Server Error" });
    }
    res.json(results);
  });
};


// APPROVE USER
exports.approveUser = (req, res) => {
  const db = require("../config/db");
  const { id } = req.params;

  const sql = `
    UPDATE users
    SET is_verified = 1, status = 'approved'
    WHERE id = ?
  `;

  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Server Error" });

    res.json({ message: "User approved successfully" });
  });
};


// REJECT USER
exports.rejectUser = (req, res) => {
  const db = require("../config/db");
  const { id } = req.params;

  const sql = `
    UPDATE users
    SET is_verified = 0, status = 'rejected'
    WHERE id = ?
  `;

  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Server Error" });

    res.json({ message: "User rejected successfully" });
  });
};



// ===============================
// GET AUDIT LOGS (ADMIN)
// ===============================
exports.getAuditLogs = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const [logs] = await db.execute(`
  SELECT 
    a.id,
    a.admin_email,
    a.action,
    a.target_user_id,
    u.full_name AS target_user_name,
    a.ip_address,
    a.created_at
  FROM audit_logs a
  LEFT JOIN users u ON a.target_user_id = u.id
  ORDER BY a.created_at DESC
  LIMIT 50
`);

    res.json(logs);

  } catch (err) {
    console.error("Audit Logs Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.reverifyUser = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { userId } = req.params;

    const ip =
      req.headers["x-forwarded-for"]?.split(",")[0] ||
      req.socket.remoteAddress;

    await db.execute(
      `
      UPDATE users
      SET 
        verification_status = 'PENDING',
        verification_remarks = NULL,
        is_profile_verified = 0
      WHERE id = ?
      `,
      [userId]
    );

    await db.execute(
      `
      INSERT INTO audit_logs
      (id, admin_id, admin_email, action, target_user_id, ip_address)
      VALUES (UUID(), ?, ?, ?, ?, ?)
      `,
      [
        req.user.id,
        req.user.email,
        "REVERIFY_USER",
        userId,
        ip
      ]
    );

    res.json({ message: "User moved back to pending" });

  } catch (err) {
    console.error("Reverify Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// GET USER DOCUMENTS (ADMIN)
exports.getUserDocuments = async (req, res) => {
  try {
    const userId = req.params.userId;

    const [rows] = await db.query(
      `SELECT resume,
              aadhaar_doc,
              caste_certificate,
              disability_certificate,
              signature,
              created_at
       FROM user_documents
       WHERE user_id = ?`,
      [userId]
    );

    if (!rows.length) return res.json([]);

    const row = rows[0];
    const documents = [];

    const baseURL = "http://localhost:5000/";

    const pushDoc = (name, path) => {
      if (path) {
        documents.push({
          id: name,
          document_type: name,
          file_url: baseURL + path.replace(/\\/g, "/"),
          uploaded_at: row.created_at
        });
      }
    };

    pushDoc("Resume", row.resume);
    pushDoc("Aadhaar", row.aadhaar_doc);
    pushDoc("Caste Certificate", row.caste_certificate);
    pushDoc("Disability Certificate", row.disability_certificate);
    pushDoc("Signature", row.signature);

    res.json(documents);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};