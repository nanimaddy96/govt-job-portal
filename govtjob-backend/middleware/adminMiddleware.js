module.exports = (req, res, next) => {
  // ✅ Ensure user exists (token middleware must run before this)
  if (!req.user) {
    return res.status(401).json({
      message: "Unauthorized. Please login."
    });
  }

  // ✅ Check role strictly
  if (req.user.role.toLowerCase() !== "admin"){
    return res.status(403).json({
      message: "Access denied. Admin only."
    });
  }

  next();
};