const express = require("express");
const router = express.Router();
const {
  createBooking,
  getUserBookings,
  getPropertyBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  updatePaymentStatus,
  checkAvailability,
} = require("../controllers/booking.controller");
const { isLoggedIn } = require("../middleware/auth.middleware");

// All booking routes require authentication
router.use(isLoggedIn);

// Create a new booking
router.post("/create", createBooking);

// Get current user's bookings
router.get("/list", getUserBookings);

// Check property availability (public endpoint for checking dates)
router.get("/availability/:propertyId", checkAvailability);

// Get bookings for a specific property (property owner only)
router.get("/property/:propertyId", getPropertyBookings);

// Get a specific booking by ID
router.get("/:id", getBookingById);

// Update booking status (property owner only)
router.patch("/:id/status", updateBookingStatus);

// Cancel a booking (booking owner or property owner)
router.patch("/:id/cancel", cancelBooking);

// Update payment status
router.patch("/:id/payment", updatePaymentStatus);

module.exports = router;
