const db = require("../config/db");

// SAVE CONTACT MESSAGE
exports.sendMessage = (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ message: "All fields required" });
  }

  const sql = `
    INSERT INTO contact_messages (name, email, message)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [name, email, message], (err) => {
    if (err) {
      return res.status(500).json({ message: "Error saving message" });
    }

    res.json({ message: "Message sent successfully" });
  });
};

// GET ALL MESSAGES (Admin)
exports.getMessages = (req, res) => {
  const sql = "SELECT * FROM contact_messages ORDER BY created_at DESC";

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Error fetching messages" });
    }

    res.json(results);
  });
};