const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const {
  getAllJobs,
  getJobById,
  getCategoriesByState,
  createJob,
  updateJob,
  deleteJob,
  getAllStates
} = require("../controllers/jobsController");
const {
  getAllJobsAdmin,
  approveJob,
  holdJob,
} = require("../controllers/jobsController");

// ===============================
// PUBLIC ROUTES
// ===============================
router.get("/categories/:stateId", getCategoriesByState);
router.get("/states", getAllStates);

// 🔥 ADMIN ROUTES FIRST
router.get("/admin", authMiddleware, adminMiddleware, getAllJobsAdmin);
router.put("/approve/:id", authMiddleware, adminMiddleware, approveJob);
router.put("/hold/:id", authMiddleware, adminMiddleware, holdJob);

// Then generic routes
router.get("/", getAllJobs);
router.get("/:id", getJobById);

// ===============================
// ADMIN CREATE / UPDATE / DELETE
// ===============================
router.post("/", authMiddleware, adminMiddleware, createJob);
router.put("/:id", authMiddleware, adminMiddleware, updateJob);
router.delete("/:id", authMiddleware, adminMiddleware, deleteJob);
module.exports = router;