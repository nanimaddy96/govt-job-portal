const db = require("../config/db");
const fs = require("fs");

// UPLOAD OR REPLACE RESUME
exports.uploadResume = (req, res, next) => {
  const userId = req.user.id;

  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const fileName = req.file.filename;
  const filePath = req.file.path;

  // Check if resume already exists
  db.query(
    "SELECT * FROM resumes WHERE user_id = ?",
    [userId],
    (err, results) => {
      if (err) return next(err);

      if (results.length > 0) {
        // Delete old file from storage
        const oldPath = results[0].file_path;
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }

        // Update resume
        db.query(
          "UPDATE resumes SET file_name = ?, file_path = ?, uploaded_at = NOW() WHERE user_id = ?",
          [fileName, filePath, userId],
          (err) => {
            if (err) return next(err);

            return res.json({ message: "Resume updated successfully" });
          }
        );
      } else {
        // Insert new resume
        db.query(
          "INSERT INTO resumes (id, user_id, file_name, file_path) VALUES (UUID(), ?, ?, ?)",
          [userId, fileName, filePath],
          (err) => {
            if (err) return next(err);

            return res
              .status(201)
              .json({ message: "Resume uploaded successfully" });
          }
        );
      }
    }
  );
};

// GET MY RESUME
exports.getMyResume = (req, res, next) => {
  const userId = req.user.id;

  db.query(
    "SELECT id, file_name, uploaded_at FROM resumes WHERE user_id = ?",
    [userId],
    (err, results) => {
      if (err) return next(err);

      if (results.length === 0) {
        return res.status(404).json({ message: "No resume found" });
      }

      res.json(results[0]);
    }
  );
};

// DELETE RESUME
exports.deleteResume = (req, res, next) => {
  const userId = req.user.id;

  db.query(
    "SELECT * FROM resumes WHERE user_id = ?",
    [userId],
    (err, results) => {
      if (err) return next(err);

      if (results.length === 0) {
        return res.status(404).json({ message: "No resume found" });
      }

      const filePath = results[0].file_path;

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      db.query(
        "DELETE FROM resumes WHERE user_id = ?",
        [userId],
        (err) => {
          if (err) return next(err);

          res.json({ message: "Resume deleted successfully" });
        }
      );
    }
  );
};
