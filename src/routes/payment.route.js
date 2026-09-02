const express = require("express");

const {
  initiatePayment,
  verifyPayment,
  getUserPayments,
  getAllPayments,
} = require("../controllers/payment.controller");

const { isLoggedIn, authAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/initiate", isLoggedIn, initiatePayment);
router.post("/verify", isLoggedIn, verifyPayment);
router.get("/user", isLoggedIn, getUserPayments);
router.get("/all", authAdmin, getAllPayments);

module.exports = router;
