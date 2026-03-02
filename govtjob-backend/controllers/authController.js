  // FULL FILE — REPLACE EVERYTHING

  const db = require("../config/db");
  const bcrypt = require("bcryptjs");
  const jwt = require("jsonwebtoken");
  const speakeasy = require("speakeasy");
  const QRCode = require("qrcode");
  const UAParser = require("ua-parser-js");
  const geoip = require("geoip-lite");

  // ================= ACTIVITY LOGGER =================
  const logActivity = async (req, userId, action) => {
    try {
      await db.execute(
        `INSERT INTO activity_logs
        (id, user_id, action, ip_address, user_agent)
        VALUES (UUID(), ?, ?, ?, ?)`,
        [userId, action, req.ip, req.headers["user-agent"] || "Unknown"]
      );
    } catch (err) {
      console.error("Activity Log Error:", err);
    }
  };

  // ================= REGISTER =================
  exports.registerUser = async (req, res) => {
    try {
      const { full_name, email, password } = req.body;

      const hashedPassword = await bcrypt.hash(password, 12);

      await db.execute(
        `INSERT INTO users (id, full_name, email, password_hash)
        VALUES (UUID(), ?, ?, ?)`,
        [full_name, email, hashedPassword]
      );

      res.status(201).json({ message: "User registered successfully" });

    } catch (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ message: "Email already exists" });
      }
      res.status(500).json({ message: "Server error" });
    }
  };

  // ================= LOGIN =================
  // ================= LOGIN (LEVEL 2 SECURE) =================
  exports.loginUser = async (req, res) => {
    try {
      const { email, password, token } = req.body;

      const [results] = await db.execute(
        "SELECT * FROM users WHERE email = ? AND deleted_at IS NULL",
        [email]
      );

      if (results.length === 0) {
        return res.status(400).json({ message: "Invalid credentials" });
      }

      const user = results[0];

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return res.status(400).json({ message: "Invalid credentials" });
      }

      // 🔐 2FA Check
      if (user.two_factor_enabled) {
        if (!token) {
          return res.status(200).json({
            twoFactorRequired: true,
            userId: user.id,
          });
        }

        // Check TOTP
        const verified = speakeasy.totp({
          secret: user.two_factor_secret,
          encoding: "base32",
          token,
        });

        if (!verified) {
          // Try backup code
          const [codes] = await db.execute(
            "SELECT * FROM user_backup_codes WHERE user_id = ? AND code = ? AND used = FALSE",
            [user.id, token]
          );

          if (codes.length === 0) {
            return res.status(400).json({ message: "Invalid 2FA code" });
          }

          // Mark backup code used
          await db.execute(
            "UPDATE user_backup_codes SET used = TRUE WHERE id = ?",
            [codes[0].id]
          );
        }
      }

      const accessToken = jwt.sign(
    { 
      id: user.id,
      email: user.email,   // ✅ ADD THIS
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

      const refreshToken = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );

      // ================= DEVICE & LOCATION INTELLIGENCE =================

  const parser = new UAParser(req.headers["user-agent"]);
  const uaResult = parser.getResult();

  const browser = uaResult.browser.name || "Unknown Browser";
  const os = uaResult.os.name || "Unknown OS";
  const deviceName = `${browser} on ${os}`;

  // Clean IP (remove IPv6 prefix if exists)
  const rawIp = req.ip.includes("::ffff:")
    ? req.ip.split("::ffff:")[1]
    : req.ip;

  // Get location
  const geo = geoip.lookup(rawIp);

  const country = geo ? geo.country : "Unknown";
  const city = geo ? geo.city : "Unknown";

  // Check if this device already exists
  const [existingSessions] = await db.execute(
    `SELECT id FROM user_sessions
    WHERE user_id = ? AND device_name = ?`,
    [user.id, deviceName]
  );

  const isNewDevice = existingSessions.length === 0;

  // Store session
  await db.execute(
    `INSERT INTO user_sessions
    (id, user_id, refresh_token, ip_address, user_agent, device_name, country, city)
    VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?)`,
    [
      user.id,
      refreshToken,
      rawIp,
      req.headers["user-agent"] || "Unknown",
      deviceName,
      country,
      city,
    ]
  );

  // If new device login
  if (isNewDevice) {
    await logActivity(req, user.id, `New device login detected (${deviceName} - ${country})`);

    // 🔔 OPTIONAL: send email alert here
    // await sendSecurityAlertEmail(user.email, deviceName, country);
  }

      await db.execute(
        "UPDATE users SET last_login_at = NOW() WHERE id = ?",
        [user.id]
      );

      await logActivity(req, user.id, "User logged in");

      res.json({
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          full_name: user.full_name,
          email: user.email,
          role: user.role,
        },
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  };
  // ================= REFRESH TOKEN =================
  exports.refreshToken = async (req, res) => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken)
        return res.status(401).json({ message: "No refresh token provided" });

      const [rows] = await db.execute(
        "SELECT * FROM users WHERE refresh_token = ? AND deleted_at IS NULL",
        [refreshToken]
      );

      if (rows.length === 0)
        return res.status(403).json({ message: "Invalid refresh token" });

      jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET,
        (err, decoded) => {
          if (err)
            return res.status(403).json({ message: "Token expired" });

          const newAccessToken = jwt.sign(
            { id: decoded.id, role: rows[0].role },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
          );

          res.json({ accessToken: newAccessToken });
        }
      );

    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  };


  // ================= GET PROFILE =================
  exports.getProfile = async (req, res) => {
  const [rows] = await db.execute(
    `SELECT 
      id, 
      full_name, 
      email, 
      phone, 
      role,
      verification_status,        -- ✅ ADD THIS
      verification_remarks,       -- ✅ ADD THIS
      email_notifications,
      application_notifications,
      admin_notifications,
      two_factor_enabled
     FROM users
     WHERE id = ? AND deleted_at IS NULL`,
    [req.user.id]
  );

  if (rows.length === 0)
    return res.status(404).json({ message: "User not found" });

  res.json(rows[0]);
};


  // ================= UPDATE PROFILE =================
  exports.updateProfile = async (req, res) => {
    const { full_name, phone } = req.body;

    await db.execute(
      "UPDATE users SET full_name=?, phone=? WHERE id=?",
      [full_name, phone, req.user.id]
    );

    await logActivity(req, req.user.id, "Updated profile");

    res.json({ message: "Profile updated" });
  };

  // ================= ENABLE 2FA =================
  exports.enableTwoFactor = async (req, res) => {
    const userId = req.user.id;

    const secret = speakeasy.generateSecret({ length: 20 });

    await db.execute(
      "UPDATE users SET two_factor_secret = ? WHERE id = ?",
      [secret.base32, userId]
    );

    const qrCode = await QRCode.toDataURL(secret.otpauth_url);

    res.json({ qrCode });
  };

  // ================= VERIFY 2FA =================
  exports.verifyTwoFactorSetup = async (req, res) => {
    const userId = req.user.id;
    const { token } = req.body;

    const [rows] = await db.execute(
      "SELECT two_factor_secret FROM users WHERE id = ?",
      [userId]
    );

    const verified = speakeasy.totp({
      secret: rows[0].two_factor_secret,
      encoding: "base32",
      token,
    });

    if (!verified)
      return res.status(400).json({ message: "Invalid code" });

    await db.execute(
      "UPDATE users SET two_factor_enabled = 1 WHERE id = ?",
      [userId]
    );

    await logActivity(req, userId, "Enabled 2FA");

    res.json({ message: "2FA enabled" });
  };

  // ================= DISABLE 2FA =================
  exports.disableTwoFactor = async (req, res) => {
    const userId = req.user.id;

    await db.execute(
      "UPDATE users SET two_factor_enabled = 0, two_factor_secret = NULL WHERE id = ?",
      [userId]
    );

    await logActivity(req, userId, "Disabled 2FA");

    res.json({ message: "2FA disabled" });
  };

  // ================= GET ACTIVITY =================
  exports.getActivityLogs = async (req, res) => {
    const [rows] = await db.execute(
      `SELECT action, ip_address, created_at
      FROM activity_logs
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 20`,
      [req.user.id]
    );

    res.json(rows);
  };

  // ================= UPDATE ACCOUNT =================
  exports.updateAccountSettings = async (req, res) => {
    const { full_name, email, phone } = req.body;

    await db.execute(
      "UPDATE users SET full_name=?, email=?, phone=? WHERE id=?",
      [full_name, email, phone, req.user.id]
    );

    await logActivity(req, req.user.id, "Updated account settings");

    res.json({ message: "Account updated" });
  };

  // ================= CHANGE PASSWORD =================
  exports.changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    const [rows] = await db.execute(
      "SELECT password_hash FROM users WHERE id=?",
      [req.user.id]
    );

    const isMatch = await bcrypt.compare(
      currentPassword,
      rows[0].password_hash
    );

    if (!isMatch)
      return res.status(400).json({ message: "Incorrect password" });

    const hashed = await bcrypt.hash(newPassword, 12);

    await db.execute(
      "UPDATE users SET password_hash=?, refresh_token=NULL WHERE id=?",
      [hashed, req.user.id]
    );

    await logActivity(req, req.user.id, "Changed password");

    res.json({ message: "Password changed" });
  };

  // ================= DELETE ACCOUNT =================
  exports.deleteAccount = async (req, res) => {
    await db.execute(
      "UPDATE users SET deleted_at = NOW() WHERE id=?",
      [req.user.id]
    );

    await logActivity(req, req.user.id, "Deleted account");

    res.json({ message: "Account deleted" });
  };

  // ================= LOGOUT ALL =================
  exports.logoutAllDevices = async (req, res) => {
    await db.execute(
      "UPDATE users SET refresh_token=NULL WHERE id=?",
      [req.user.id]
    );

    res.json({ message: "Logged out from all devices" });
  };


  // ================= UPDATE NOTIFICATIONS =================
  exports.updateNotificationSettings = async (req, res) => {
    try {
      const {
        email_notifications,
        application_notifications,
        admin_notifications
      } = req.body;

      await db.execute(
        `UPDATE users SET
        email_notifications = ?,
        application_notifications = ?,
        admin_notifications = ?
        WHERE id = ?`,
        [
          email_notifications,
          application_notifications,
          admin_notifications,
          req.user.id
        ]
      );

      await logActivity(req, req.user.id, "Updated notification settings");

      res.json({ message: "Notification preferences updated" });

    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  };
  // ================= LOGOUT =================
  exports.logoutUser = async (req, res) => {
    try {
      await db.execute(
        "UPDATE users SET refresh_token = NULL WHERE id = ?",
        [req.user.id]
      );

      await logActivity(req, req.user.id, "User logged out");

      res.json({ message: "Logged out successfully" });

    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  };


  // ================= GENERATE BACKUP CODES =================
  exports.generateBackupCodes = async (req, res) => {
    try {
      const userId = req.user.id;

      const codes = [];

      for (let i = 0; i < 5; i++) {
        const code = crypto.randomBytes(3).toString("hex");
        codes.push(code);

        await db.execute(
          `INSERT INTO user_backup_codes (id, user_id, code)
          VALUES (UUID(), ?, ?)`,
          [userId, code]
        );
      }

      res.json({ backupCodes: codes });

    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  };


  // ================= GET ACTIVE SESSIONS =================
  exports.getActiveSessions = async (req, res) => {
    try {
      const [rows] = await db.execute(
        `SELECT id, ip_address, user_agent, created_at
        FROM user_sessions
        WHERE user_id = ?
        ORDER BY created_at DESC`,
        [req.user.id]
      );

      res.json(rows);

    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  };


  // ================= LOGOUT SPECIFIC SESSION =================
  exports.logoutSession = async (req, res) => {
    try {
      const { sessionId } = req.params;

      await db.execute(
        "DELETE FROM user_sessions WHERE id = ? AND user_id = ?",
        [sessionId, req.user.id]
      );

      res.json({ message: "Session logged out successfully" });

    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  };

  // ================= RESUBMIT FOR VERIFICATION =================
exports.resubmitForVerification = async (req, res) => {
  try {
    const userId = req.user.id;

    // Only allow if currently rejected
    const [[user]] = await db.execute(
      "SELECT verification_status FROM users WHERE id = ?",
      [userId]
    );

    if (!user || user.verification_status !== "REJECTED") {
      return res.status(400).json({
        message: "Only rejected users can resubmit."
      });
    }

    await db.execute(
      `
      UPDATE users
      SET 
        verification_status = 'PENDING',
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