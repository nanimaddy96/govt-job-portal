const db = require("../config/db");

console.log("🔥 JOBS CONTROLLER LOADED");

// ==========================================
// GET ALL JOBS (RELATIONAL + CENTRAL SUPPORT)
// ==========================================
exports.getAllJobs = async (req, res) => {
  try {
    const {
      level,            // 'state' or 'central'
      stateId,
      categoryId,
      sort = "latest",
      search = "",
      page = 1
    } = req.query;

    const limit = 15;
    const pageNumber = parseInt(page) || 1;
    const offset = (pageNumber - 1) * limit;

    let baseSql = `
      FROM jobs j
      INNER JOIN states s ON j.state_id = s.id
      INNER JOIN categories c ON j.category_id = c.id
      WHERE j.status = 'active'
    `;

    const values = [];

    // 🔹 LEVEL FILTER (central / state)
    if (level) {
      baseSql += " AND s.level = ?";
      values.push(level);
    }

    // 🔹 STATE FILTER
    if (stateId) {
      baseSql += " AND j.state_id = ?";
      values.push(parseInt(stateId));
    }

    // 🔹 CATEGORY FILTER
    if (categoryId) {
      baseSql += " AND j.category_id = ?";
      values.push(parseInt(categoryId));
    }

    // 🔹 GLOBAL SEARCH
    if (search.trim() !== "") {
      baseSql += `
        AND (
          j.title LIKE ?
          OR j.organization LIKE ?
          OR j.description LIKE ?
          OR s.name LIKE ?
          OR c.name LIKE ?
        )
      `;

      const keyword = `%${search.trim()}%`;
      values.push(keyword, keyword, keyword, keyword, keyword);
    }

    // 🔹 SORTING
    let orderClause = "";

    switch (sort) {
      case "salary":
        orderClause = `
          ORDER BY 
          CAST(
            REPLACE(
              REPLACE(
                SUBSTRING_INDEX(j.salary_range, '–', 1),
                '₹', ''
              ),
              ',', ''
            ) AS UNSIGNED
          ) DESC
        `;
        break;

      case "lastdate":
        orderClause = " ORDER BY j.last_date ASC";
        break;

      default:
        orderClause = " ORDER BY j.posted_date DESC";
    }

    // ✅ TOTAL COUNT
    const countSql = `
      SELECT COUNT(*) as total
      ${baseSql}
    `;

    const [countResult] = await db.execute(countSql, values);
    const totalJobs = countResult[0].total;
    const totalPages = Math.ceil(totalJobs / limit);

    // ✅ FINAL PAGINATED QUERY
    const finalSql = `
      SELECT 
        j.*,
        s.name AS state_name,
        s.level AS state_level,
        c.name AS category_name
      ${baseSql}
      ${orderClause}
      LIMIT ${limit} OFFSET ${offset}
    `;

    const [rows] = await db.execute(finalSql, values);

    res.json({
      jobs: rows,
      currentPage: pageNumber,
      totalPages,
      totalJobs
    });

  } catch (err) {
    console.error("Jobs Controller Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
// ==========================================
// GET ALL JOBS (ADMIN - ALL STATUSES)
// ==========================================
// ==========================================
// GET ALL JOBS (ADMIN - ALL STATUSES + PAGINATION)
// ==========================================
exports.getAllJobsAdmin = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const pageNumber = parseInt(page) || 1;
    const pageLimit = parseInt(limit) || 10;
    const offset = (pageNumber - 1) * pageLimit;

    let baseSql = `
      FROM jobs j
      JOIN states s ON j.state_id = s.id
      JOIN categories c ON j.category_id = c.id
      WHERE 1=1
    `;

    const values = [];

    if (status && status !== "ALL") {
      baseSql += " AND j.status = ?";
      values.push(status);
    }

    // 🔹 Get total count
    const countSql = `SELECT COUNT(*) as total ${baseSql}`;
    const [countResult] = await db.execute(countSql, values);
    const totalJobs = countResult[0].total;
    const totalPages = Math.ceil(totalJobs / pageLimit);

    // 🔹 Final paginated query
    const finalSql = `
      SELECT 
        j.*,
        s.name AS state_name,
        c.name AS category_name
      ${baseSql}
      ORDER BY j.posted_date DESC
      LIMIT ? OFFSET ?
    `;

    const [rows] = await db.execute(finalSql, [
      ...values,
      pageLimit,
      offset
    ]);

    res.json({
      jobs: rows,
      currentPage: pageNumber,
      totalPages,
      totalJobs
    });

  } catch (err) {
    console.error("Admin Jobs Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ==========================================
// GET JOB BY ID
// ==========================================
exports.getJobById = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `
      SELECT 
        j.*,
        s.name AS state_name,
        s.level AS state_level,
        c.name AS category_name
      FROM jobs j
      JOIN states s ON j.state_id = s.id
      JOIN categories c ON j.category_id = c.id
      WHERE j.id = ?
      `,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json(rows[0]);

  } catch (err) {
    console.error("JobById Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ==========================================
// GET CATEGORIES BY STATE (WITH CENTRAL)
// ==========================================
exports.getCategoriesByState = async (req, res) => {
  try {
    const { stateId } = req.params;

    let sql = "";
    let values = [];

    // 🔥 CENTRAL OPTION (stateId = 0)
    if (parseInt(stateId) === 0) {
      sql = `
        SELECT id, name
        FROM categories
        WHERE level = 'central'
        AND is_active = 1
        ORDER BY name ASC
      `;
    } 
    // 🔥 STATE SPECIFIC
    else {
      sql = `
        SELECT 
          c.id,
          c.name
        FROM categories c
        JOIN state_category_map scm 
          ON scm.category_id = c.id
        WHERE scm.state_id = ?
        AND c.is_active = 1
        AND scm.is_active = 1
        ORDER BY c.name ASC
      `;
      values.push(stateId);
    }

    const [rows] = await db.execute(sql, values);

    res.json(rows);

  } catch (err) {
    console.error("Categories Fetch Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// ==========================================
// CREATE JOB (ADMIN ONLY)
// ==========================================
exports.createJob = async (req, res) => {
  try {
    const {
      title,
      department,
      organization,
      state,
      qualification_required,
      age_min,
      age_max,
      category,
      level,
      vacancies,
      salary_range,
      last_date,
      description,
      apply_link,
      status
    } = req.body;

    await db.execute(
      `
      INSERT INTO jobs (
        title,
        department,
        organization,
        state_id,
        qualification_required,
        age_min,
        age_max,
        category_id,
        level,
        vacancies,
        salary_range,
        last_date,
        description,
        apply_link,
        status,
        posted_date
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
      `,
      [
        title,
        department,
        organization,
        state,
        qualification_required,
        age_min,
        age_max,
        category,
        level,
        vacancies,
        salary_range,
        last_date,
        description,
        apply_link,
        "PENDING" // 🔥 FORCE PENDING
      ]
    );
    // 🔔 Notify all admins
await db.execute(
  `
  INSERT INTO notifications (id, user_id, title, message, type)
  SELECT UUID(), id, ?, ?, ?
  FROM users
  WHERE role = 'ADMIN'
  `,
  [
    "New Job Submitted",
    `A new job "${title}" is waiting for approval`,
    "NEW_JOB"
  ]
);

    res.json({ message: "Job submitted for admin approval" });

  } catch (err) {
    console.error("Create Job Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};



// ==========================================
// UPDATE JOB (ADMIN ONLY)
// ==========================================
exports.updateJob = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      department,
      organization,
      qualification_required,
      age_min,
      age_max,
      vacancies,
      salary_range,
      last_date,
      description,
      apply_link
    } = req.body;

    await db.execute(
      `
      UPDATE jobs
      SET
        title = ?,
        department = ?,
        organization = ?,
        qualification_required = ?,
        age_min = ?,
        age_max = ?,
        vacancies = ?,
        salary_range = ?,
        last_date = ?,
        description = ?,
        apply_link = ?
      WHERE id = ?
      `,
      [
        title,
        department,
        organization,
        qualification_required,
        age_min,
        age_max,
        vacancies,
        salary_range,
        last_date,
        description,
        apply_link,
        id
      ]
    );

    res.json({ message: "Job updated successfully" });

  } catch (err) {
    console.error("Update Job Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// ==========================================
// APPROVE JOB (ADMIN)
// ==========================================
exports.approveJob = async (req, res) => {
  try {
    await db.execute(
      "UPDATE jobs SET status = 'active' WHERE id = ?",
      [req.params.id]
    );
    // Get job owner
const [jobRows] = await db.execute(
  "SELECT created_by FROM jobs WHERE id = ?",
  [req.params.id]
);

if (jobRows.length > 0) {
  await db.execute(
    `
    INSERT INTO notifications (id, user_id, title, message, type)
    VALUES (UUID(), ?, ?, ?, ?)
    `,
    [
      jobRows[0].created_by,
      "Job Approved",
      "Your job has been approved by admin",
      "JOB_APPROVED"
    ]
  );
}

    res.json({ message: "Job approved successfully" });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


// ==========================================
// HOLD JOB (ADMIN)
// ==========================================
exports.holdJob = async (req, res) => {
  try {
    await db.execute(
      "UPDATE jobs SET status = 'ON_HOLD' WHERE id = ?",
      [req.params.id]
    );
    const [jobRows] = await db.execute(
  "SELECT created_by FROM jobs WHERE id = ?",
  [req.params.id]
);

if (jobRows.length > 0) {
  await db.execute(
    `
    INSERT INTO notifications (id, user_id, title, message, type)
    VALUES (UUID(), ?, ?, ?, ?)
    `,
    [
      jobRows[0].created_by,
      "Job Put On Hold",
      "Your job has been moved to On Hold by admin",
      "JOB_HOLD"
    ]
  );
}

    res.json({ message: "Job moved to On Hold" });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


// ==========================================
// DELETE JOB (ADMIN ONLY)
// ==========================================
exports.deleteJob = async (req, res) => {
  try {
    const { id } = req.params;

    await db.execute(
      `
      DELETE FROM jobs
      WHERE id = ?
      `,
      [id]
    );

    res.json({ message: "Job deleted successfully" });

  } catch (err) {
    console.error("Delete Job Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
// ==========================================
// GET ALL STATES
// ==========================================
exports.getAllStates = async (req, res) => {
  try {
    const sql = `
      SELECT id, name, level
      FROM states
      WHERE is_active = 1
      ORDER BY name ASC
    `;

    const [rows] = await db.execute(sql);

    res.json(rows);

  } catch (err) {
    console.error("States Fetch Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};