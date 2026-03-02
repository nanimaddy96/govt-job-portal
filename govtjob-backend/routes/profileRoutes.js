const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const authController = require("../controllers/authController");

const {
  getProfile,
  savePersonalInfo,
  addEducation,
  deleteEducation,
  addExperience,
  deleteExperience,
  uploadPhoto,
  uploadDocuments
} = require("../controllers/profileController");


// ===============================
// PROFILE FETCH
// ===============================
router.get("/", authMiddleware, getProfile);


// ===============================
// PERSONAL INFO
// ===============================
router.post("/personal", authMiddleware, savePersonalInfo);


// ===============================
// EDUCATION
// ===============================
router.post("/education", authMiddleware, addEducation);
router.delete("/education/:id", authMiddleware, deleteEducation);


// ===============================
// EXPERIENCE
// ===============================
router.post("/experience", authMiddleware, addExperience);
router.delete("/experience/:id", authMiddleware, deleteExperience);


// ===============================
// PROFILE PHOTO UPLOAD
// ===============================
router.post(
  "/upload-photo",
  authMiddleware,
  upload.single("photo"),
  uploadPhoto
);


// ===============================
// DOCUMENTS UPLOAD
// ===============================
router.post(
  "/upload-documents",
  authMiddleware,
  upload.fields([
    { name: "aadhaar_doc", maxCount: 1 },
    { name: "caste_certificate", maxCount: 1 },
    { name: "disability_certificate", maxCount: 1 },
    { name: "signature", maxCount: 1 }
  ]),
  uploadDocuments
);
router.put(
  "/resubmit-verification",
  authMiddleware,
  authController.resubmitForVerification
);


module.exports = router;