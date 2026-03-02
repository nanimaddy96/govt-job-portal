require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const jobsRoutes = require("./routes/jobsRoutes");
const applicationsRoutes = require("./routes/applicationsRoutes");
const savedJobsRoutes = require("./routes/savedJobsRoutes");
const adminRoutes = require("./routes/adminRoutes");
const resumeRoutes = require("./routes/resumeRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const errorHandler = require("./middleware/errorMiddleware");
const statesRoutes = require("./routes/statesRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const qualificationRoutes = require("./routes/qualificationRoutes");
const profileRoutes = require("./routes/profileRoutes");
const contactRoutes = require("./routes/contactRoutes");

const app = express();

app.use(cors({
  origin: ["http://localhost:8081", "http://localhost:8080"],
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobsRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/states", statesRoutes);
app.use("/api/qualifications", qualificationRoutes);
app.use("/api/applications", applicationsRoutes);
app.use("/api/saved-jobs", savedJobsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/api/notifications", notificationRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/contact", contactRoutes);
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    uptime: process.uptime(),
    timestamp: new Date(),
  });
});
app.get("/api/db-health", (req, res) => {
  db.query("SELECT 1", (err) => {
    if (err) {
      return res.status(500).json({
        status: "Database connection failed",
      });
    }

    res.json({
      status: "Database connected",
    });
  });
});
app.use(errorHandler);

app.get("/", (req, res) => {
  res.send("Job Basket Backend Running 🚀");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


(async () => {
  try {
    const [rows] = await db.execute("SELECT 1");
    console.log("✅ DB Test Query Success");
  } catch (err) {
    console.error("❌ DB Test Failed:", err);
  }
})();

