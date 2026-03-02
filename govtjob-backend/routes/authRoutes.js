const express = require("express");
const router = express.Router();

const authLimiter = require("../middleware/authLimiter");
const authMiddleware = require("../middleware/authMiddleware");

const {
  registerUser,
  loginUser,
  refreshToken,
  logoutUser,
  getProfile,
    updateProfile,
  updateAccountSettings,
  changePassword,
  updateNotificationSettings,
  deleteAccount,
  logoutAllDevices,
  enableTwoFactor,
verifyTwoFactorSetup,
disableTwoFactor,
getActivityLogs,generateBackupCodes,
getActiveSessions,
logoutSession,  
} = require("../controllers/authController");


// 🔐 Auth routes
router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);
router.post("/refresh-token", refreshToken);
router.post("/logout", authMiddleware, logoutUser);

// 👤 Profile routes
router.get("/profile", authMiddleware, getProfile);
router.put("/profile", authMiddleware, updateProfile);
router.put("/change-password", authMiddleware, changePassword);

router.put("/settings/account", authMiddleware, updateAccountSettings);
router.put("/settings/notifications", authMiddleware, updateNotificationSettings);
router.post("/settings/logout-all", authMiddleware, logoutAllDevices);
router.delete("/settings/delete-account", authMiddleware, deleteAccount);

router.post("/2fa/enable", authMiddleware, enableTwoFactor);
router.post("/2fa/verify", authMiddleware, verifyTwoFactorSetup);
router.post("/2fa/disable", authMiddleware, disableTwoFactor);

router.get("/activity", authMiddleware, getActivityLogs);

router.get("/sessions", authMiddleware, getActiveSessions);
router.delete("/sessions/:sessionId", authMiddleware, logoutSession);
router.post("/backup-codes", authMiddleware, generateBackupCodes);

module.exports = router;