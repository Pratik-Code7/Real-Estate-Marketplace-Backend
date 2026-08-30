const express = require("express");
const router = express.Router();
const {
  createReview,
  getPropertyReviews,
  getReviewById,
  updateReview,
  deleteReview,
  getAllReviews,
} = require("../controllers/review.controller");
const { isLoggedIn } = require("../middleware/auth.middleware");

// Public routes - anyone can view reviews
router.get("/property/:propertyId", getPropertyReviews);
router.get("/:id", getReviewById);
router.get("/", getAllReviews);

// Protected routes - require authentication
router.post("/create", isLoggedIn, createReview);
router.patch("/:id", isLoggedIn, updateReview);
router.delete("/:id", isLoggedIn, deleteReview);

module.exports = router;
