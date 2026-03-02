const db = require("../config/db");
const { v4: uuidv4 } = require("uuid");

// ===============================
// GET USER NOTIFICATIONS
// ===============================
exports.getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.id;

    // 🔥 Auto delete notifications older than 30 days
    await db.query(`
      DELETE FROM notifications
      WHERE created_at < NOW() - INTERVAL 30 DAY
    `);

    const [rows] = await db.query(
      `
      SELECT * FROM notifications
      WHERE user_id = ?
      ORDER BY created_at DESC
      `,
      [userId]
    );

    res.json(rows);
  } catch (error) {
    console.error("🔥 ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// MARK AS READ
// ===============================
exports.markAsRead = async (req, res) => {
  try {
    const notificationId = req.params.id;

    await db.query(
      `
      UPDATE notifications
      SET is_read = 1
      WHERE id = ?
      `,
      [notificationId]
    );

    res.json({ message: "Marked as read" });
  } catch (error) {
    console.error("🔥 ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// CREATE NOTIFICATION
// ===============================
exports.createNotification = async (req, res) => {
  try {
    const { user_id, message } = req.body;

    await db.query(
      `
      INSERT INTO notifications (id, user_id, message)
      VALUES (?, ?, ?)
      `,
      [uuidv4(), user_id, message]
    );

    res.json({ message: "Notification created" });
  } catch (error) {
    console.error("🔥 ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};