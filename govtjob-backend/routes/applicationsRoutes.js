const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const controller = require("../controllers/applicationsController");

// USER ROUTES
router.post("/", auth, controller.applyJob);
router.get("/", auth, controller.getAppliedJobs);
router.delete("/:id", auth, controller.deleteApplication);

// ===============================
// ADMIN ROUTES
// ===============================

// Get all applications
router.get(
  "/admin/all",
  auth,
  adminMiddleware,
  controller.getAllApplicationsForAdmin
);

// Update application status
router.put(
  "/admin/update/:id",
  auth,
  adminMiddleware,
  controller.updateApplicationStatus
);

module.exports = router;