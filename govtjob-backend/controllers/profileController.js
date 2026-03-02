const db = require("../config/db");
// ===============================
// CHECK PROFILE COMPLETION
// ===============================
const checkProfileCompletion = async (userId) => {
  try {
    // 1️⃣ Personal Info
    const [[personal]] = await db.execute(
      `SELECT father_name, dob, gender, category, state 
       FROM user_profiles 
       WHERE user_id = ?`,
      [userId]
    );

    // 2️⃣ Documents
    const [[documents]] = await db.execute(
      `SELECT aadhaar_doc, signature 
       FROM user_documents 
       WHERE user_id = ?`,
      [userId]
    );

    // 3️⃣ Education
    const [education] = await db.execute(
      `SELECT id FROM education_details WHERE user_id = ?`,
      [userId]
    );

    const isComplete =
      personal &&
      personal.father_name &&
      personal.dob &&
      personal.gender &&
      personal.category &&
      personal.state &&
      documents &&
      documents.aadhaar_doc &&
      documents.signature &&
      education.length > 0;

    await db.execute(
      "UPDATE users SET profile_completed = ? WHERE id = ?",
      [isComplete ? 1 : 0, userId]
    );

  } catch (err) {
    console.error("Profile Completion Check Error:", err);
  }
};
// ===============================
// GET FULL PROFILE
// ===============================
exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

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
    const [[userMeta]] = await db.execute(
  `SELECT verification_status, verified_at, verified_by 
   FROM users 
   WHERE id = ?`,
  [userId]
);
    res.json({
  personal: personal || null,
  education,
  experience,
  documents: documents || null,
  verification_status: userMeta.verification_status,
  verified_at: userMeta.verified_at,
  verified_by: userMeta.verified_by
});
  } catch (err) {
    console.error("Get Profile Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// ===============================
// SAVE / UPDATE PERSONAL INFO
// ===============================
const cleanValue = (val) => val === undefined ? null : val;
// ===============================
// SAVE / UPDATE PERSONAL INFO
// ===============================
exports.savePersonalInfo = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      father_name,
      mother_name,
      dob,
      gender,
      category,
      aadhaar_number,
      address,
      state,
      district,
      pincode
    } = req.body;

    // Check if profile exists
    const [[existing]] = await db.execute(
      "SELECT id FROM user_profiles WHERE user_id = ?",
      [userId]
    );

    if (!existing) {
      // INSERT
      await db.execute(
        `INSERT INTO user_profiles
         (id, user_id, father_name, mother_name, dob, gender, category, aadhaar_number, address, state, district, pincode)
         VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          father_name ?? null,
          mother_name ?? null,
          dob ?? null,
          gender ?? null,
          category ?? null,
          aadhaar_number ?? null,
          address ?? null,
          state ?? null,
          district ?? null,
          pincode ?? null
        ]
      );
    } else {
      // UPDATE
      await db.execute(
        `UPDATE user_profiles SET
          father_name = ?,
          mother_name = ?,
          dob = ?,
          gender = ?,
          category = ?,
          aadhaar_number = ?,
          address = ?,
          state = ?,
          district = ?,
          pincode = ?
         WHERE user_id = ?`,
        [
          father_name ?? null,
          mother_name ?? null,
          dob ?? null,
          gender ?? null,
          category ?? null,
          aadhaar_number ?? null,
          address ?? null,
          state ?? null,
          district ?? null,
          pincode ?? null,
          userId
        ]
      );
    }

    await checkProfileCompletion(userId);

    res.json({ message: "Personal information saved successfully" });

  } catch (err) {
    console.error("Save Personal Info Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// UPLOAD PROFILE PHOTO
// ===============================
exports.uploadPhoto = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const photoPath = req.file.path;

    await db.execute(
      `
      INSERT INTO user_profiles (id, user_id, photo)
      VALUES (UUID(), ?, ?)
      ON DUPLICATE KEY UPDATE photo = VALUES(photo)
      `,
      [userId, photoPath]
    );

    res.json({ message: "Photo uploaded", photo: photoPath });

  } catch (err) {
    console.error("Upload Photo Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// ===============================
// UPLOAD DOCUMENTS
// ===============================
exports.uploadDocuments = async (req, res) => {
  // BLOCK IF VERIFIED
const [[user]] = await db.execute(
  "SELECT verification_status FROM users WHERE id = ?",
  [req.user.id]
);

if (user.verification_status === "VERIFIED") {
  return res.status(403).json({
    message: "Profile is locked after verification"
  });
}
  try {
    const userId = req.user.id;const [[user]] = await db.execute(
  "SELECT verification_status FROM users WHERE id = ?",
  [userId]
);

if (user.verification_status === "VERIFIED") {
  return res.status(403).json({
    message: "Profile is locked after verification"
  });
} 

    const aadhaar_doc = req.files?.aadhaar_doc?.[0]?.path || null;
    const caste_certificate = req.files?.caste_certificate?.[0]?.path || null;
    const disability_certificate = req.files?.disability_certificate?.[0]?.path || null;
    const signature = req.files?.signature?.[0]?.path || null;

    // Check if row exists
    const [[existing]] = await db.execute(
      "SELECT id FROM user_documents WHERE user_id = ?",
      [userId]
    );

    if (!existing) {
      await db.execute(
        `
        INSERT INTO user_documents
        (user_id, aadhaar_doc, caste_certificate, disability_certificate, signature)
        VALUES (?, ?, ?, ?, ?)
        `,
        [
          userId,
          aadhaar_doc,
          caste_certificate,
          disability_certificate,
          signature
        ]
      );
    } else {
      await db.execute(
        `
        UPDATE user_documents
        SET
          aadhaar_doc = COALESCE(?, aadhaar_doc),
          caste_certificate = COALESCE(?, caste_certificate),
          disability_certificate = COALESCE(?, disability_certificate),
          signature = COALESCE(?, signature)
        WHERE user_id = ?
        `,
        [
          aadhaar_doc,
          caste_certificate,
          disability_certificate,
          signature,
          userId
        ]
      );
    }

    await checkProfileCompletion(userId);
res.json({ message: "Documents uploaded successfully" });

  } catch (err) {
    console.error("Upload Documents Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// ADD EDUCATION (PRODUCTION VERSION)
// ===============================
exports.addEducation = async (req, res) => {
  // BLOCK IF VERIFIED
const [[user]] = await db.execute(
  "SELECT verification_status FROM users WHERE id = ?",
  [req.user.id]
);

if (user.verification_status === "VERIFIED") {
  return res.status(403).json({
    message: "Profile is locked after verification"
  });
}
  try {
    const userId = req.user.id;
    const [[user]] = await db.execute(
  "SELECT verification_status FROM users WHERE id = ?",
  [userId]
);

if (user.verification_status === "VERIFIED") {
  return res.status(403).json({
    message: "Profile is locked after verification"
  });
}
    const {
      qualification,
      board_university,
      year_of_passing,
      percentage,
      stream
    } = req.body;

    // ✅ Validation
    if (!qualification || !board_university || !year_of_passing) {
      return res.status(400).json({
        message: "Qualification, University and Year of Passing are mandatory"
      });
    }

    if (year_of_passing < 1950 || year_of_passing > new Date().getFullYear()) {
      return res.status(400).json({
        message: "Invalid year of passing"
      });
    }

    await db.execute(
      `
      INSERT INTO education_details
      (user_id, qualification, board_university, year_of_passing, percentage, stream)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        userId,
        qualification.trim(),
        board_university.trim(),
        year_of_passing,
        percentage || null,
        stream || null
      ]
    );

    await checkProfileCompletion(userId);
res.json({ message: "Education added successfully" });

  } catch (err) {
    console.error("Add Education Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// ===============================
// DELETE EDUCATION (SAFE)
// ===============================
exports.deleteEducation = async (req, res) => {
  try {
    const userId = req.user.id;
    const [[user]] = await db.execute(
  "SELECT verification_status FROM users WHERE id = ?",
  [userId]
);

if (user.verification_status === "VERIFIED") {
  return res.status(403).json({
    message: "Profile is locked after verification"
  });
}
    const { id } = req.params;

    const [result] = await db.execute(
      "DELETE FROM education_details WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Education record not found" });
    }

    await checkProfileCompletion(userId);
res.json({ message: "Education removed successfully" });

  } catch (err) {
    console.error("Delete Education Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// ===============================
// ADD EXPERIENCE (PRODUCTION)
// ===============================
exports.addExperience = async (req, res) => {
  // BLOCK IF VERIFIED
const [[user]] = await db.execute(
  "SELECT verification_status FROM users WHERE id = ?",
  [req.user.id]
);

if (user.verification_status === "VERIFIED") {
  return res.status(403).json({
    message: "Profile is locked after verification"
  });
}
  try {
    const userId = req.user.id;
    const [[user]] = await db.execute(
  "SELECT verification_status FROM users WHERE id = ?",
  [userId]
);

if (user.verification_status === "VERIFIED") {
  return res.status(403).json({
    message: "Profile is locked after verification"
  });
}
    const {
      organization,
      role,
      start_date,
      end_date,
      description
    } = req.body;

    // ✅ Validation
    if (!organization || !role || !start_date) {
      return res.status(400).json({
        message: "Organization, Role and Start Date are mandatory"
      });
    }

    if (end_date && new Date(end_date) < new Date(start_date)) {
      return res.status(400).json({
        message: "End date cannot be before start date"
      });
    }

    await db.execute(
      `
      INSERT INTO experience_details
      (user_id, organization, role, start_date, end_date, description)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        userId,
        organization.trim(),
        role.trim(),
        start_date,
        end_date || null,
        description || null
      ]
    );

    res.json({ message: "Experience added successfully" });

  } catch (err) {
    console.error("Add Experience Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// ===============================
// DELETE EXPERIENCE (SAFE)
// ===============================
exports.deleteExperience = async (req, res) => {
  try {
    const userId = req.user.id;
    const [[user]] = await db.execute(
  "SELECT verification_status FROM users WHERE id = ?",
  [userId]
);

if (user.verification_status === "VERIFIED") {
  return res.status(403).json({
    message: "Profile is locked after verification"
  });
}
    const { id } = req.params;

    const [result] = await db.execute(
      "DELETE FROM experience_details WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Experience record not found" });
    }

    res.json({ message: "Experience removed successfully" });

  } catch (err) {
    console.error("Delete Experience Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.resubmitForVerification = async (req, res) => {
  try {
    const userId = req.user.id;

    await db.execute(
      `
      UPDATE users
      SET verification_status = 'PENDING',
          verification_remarks = NULL
      WHERE id = ?
      `,
      [userId]
    );

    res.json({ message: "Profile resubmitted for verification." });

  } catch (err) {
    console.error("Resubmit Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
