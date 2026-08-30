const router = require("express").Router();
const adminController = require("../controllers/admin.controller");
const { authAdmin } = require("../middleware/auth.middleware");

// Dashboard statistics
router.get("/stats", authAdmin, adminController.getDashboardStats);

// Recent properties
router.get(
  "/properties/recent",
  authAdmin,
  adminController.getRecentProperties,
);

// Users by role statistics
router.get("/users/roles", authAdmin, adminController.getUsersByRole);

// All users management
router.get("/users", authAdmin, adminController.getAllUsers);
router.get("/users/:id", authAdmin, adminController.getUserDetails);
router.put("/users/:id", authAdmin, adminController.updateUser);
router.delete("/users/:id", authAdmin, adminController.deleteUser);
router.patch("/users/:id/verify", authAdmin, adminController.verifyUser);

// Property management
router.put("/properties/:id", authAdmin, adminController.updateProperty);
router.delete("/properties/:id", authAdmin, adminController.deleteProperty);
router.patch(
  "/properties/:id/approve",
  authAdmin,
  adminController.approveProperty,
);
router.patch(
  "/properties/:id/reject",
  authAdmin,
  adminController.rejectProperty,
);

// Recent inquiries (placeholder)
router.get("/inquiries/recent", authAdmin, adminController.getRecentInquiries);

// Recent reviews (placeholder)
router.get("/reviews/recent", authAdmin, adminController.getRecentReviews);

// Get all favorites for admin
router.get("/favorites", authAdmin, adminController.getAllFavorites);

// Bookings management
router.get("/bookings", authAdmin, adminController.getAllBookings);
router.patch("/bookings/:id/status", authAdmin, adminController.updateBookingStatus);

// chart by me
router.get("/chart", authAdmin, adminController.getChartData);
router.get("/stats", authAdmin, adminController.getDashboardStats);

// router.get("/chart", authAdmin, adminController.getChartData);

router.get(
  "/properties/recent",
  authAdmin,
  adminController.getRecentProperties,
);
module.exports = router;
