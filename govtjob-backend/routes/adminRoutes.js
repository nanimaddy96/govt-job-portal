const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const adminController = require("../controllers/adminController");
const {
  getDashboardStats,
  getAllUsersForReview,
  verifyUserProfile,
  rejectUserProfile,
  getPublicStats, 
    getUserFullProfile,
  approveJob,
  holdJob,
  getJobsForAdmin,

} = require("../controllers/adminController");

// ===============================
// ADMIN PROTECTED ROUTES
// ===============================

// Dashboard Stats
router.get(
  "/stats",
  authMiddleware,
  adminMiddleware,
  getDashboardStats
);

// Get Users for Review (Search + Filter supported)
router.get(
  "/users",
  authMiddleware,
  adminMiddleware,
  getAllUsersForReview
);

// Verify User
router.put(
  "/verify/:userId",
  authMiddleware,
  adminMiddleware,
  verifyUserProfile
);

// Reject User
router.put(
  "/reject/:userId",
  authMiddleware,
  adminMiddleware,
  rejectUserProfile
);
router.get(
  "/user-profile/:userId",
  authMiddleware,
  adminMiddleware,
  getUserFullProfile
);
// ===============================
// PUBLIC ROUTE
// ===============================
router.get("/public-stats", getPublicStats);
// ===============================
// JOB VERIFICATION (ADMIN)
// ===============================

// Get Pending Jobs
router.get(
  "/jobs",
  authMiddleware,
  adminMiddleware,
  getJobsForAdmin
);

// Approve Job
router.put(
  "/jobs/approve/:jobId",
  authMiddleware,
  adminMiddleware,
  approveJob
);

// Reject Job
router.put(
  "/jobs/reject/:jobId",
  authMiddleware,
  adminMiddleware,
  holdJob
);

router.get("/audit-logs", authMiddleware, adminMiddleware, adminController.getAuditLogs);
router.put("/users/:userId/reverify", authMiddleware, adminMiddleware, adminController.reverifyUserProfile);
router.put(
  "/users/:userId/reverify",
  authMiddleware,
  adminMiddleware,
  adminController.reverifyUser
);
router.get(
  "/user-documents/:userId",
  authMiddleware,
  adminMiddleware,
  adminController.getUserDocuments
);
module.exports = router;