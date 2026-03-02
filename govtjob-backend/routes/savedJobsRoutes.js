const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const savedJobsController = require("../controllers/savedJobsController");

// SAVE JOB
router.post("/", authMiddleware, savedJobsController.saveJob);

// GET SAVED JOBS
router.get("/", authMiddleware, savedJobsController.getSavedJobs);

// REMOVE SAVED JOB
router.delete("/:jobId", authMiddleware, savedJobsController.unsaveJob);

module.exports = router;