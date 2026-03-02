const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure directories exist
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

ensureDir("uploads/profile");
ensureDir("uploads/documents");
ensureDir("uploads/resume");

// Storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (file.fieldname === "photo") {
      cb(null, "uploads/profile/");
    } else if (
      file.fieldname === "aadhaar_doc" ||
      file.fieldname === "caste_certificate" ||
      file.fieldname === "disability_certificate" ||
      file.fieldname === "signature"
    ) {
      cb(null, "uploads/documents/");
    } else if (file.fieldname === "resume") {
      cb(null, "uploads/resume/");
    } else {
      cb(null, "uploads/");
    }
  },

  filename: function (req, file, cb) {
    const userId = req.user ? req.user.id : "guest";
    const uniqueName =
      userId +
      "-" +
      Date.now() +
      path.extname(file.originalname);

    cb(null, uniqueName);
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedPdf = ["application/pdf"];
  const allowedImages = ["image/jpeg", "image/png", "image/jpg"];

  if (
    file.fieldname === "photo" ||
    file.fieldname === "signature"
  ) {
    if (allowedImages.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG/PNG images allowed"), false);
    }
  } else {
    if (allowedPdf.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files allowed"), false);
    }
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

module.exports = upload;