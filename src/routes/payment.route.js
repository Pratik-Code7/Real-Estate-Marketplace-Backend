const express = require("express");

const {
  initiatePayment,
  verifyPayment,
} = require("../controllers/payment.controller");

const { isLoggedIn } = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/initiate", isLoggedIn, initiatePayment);

router.post("/verify", isLoggedIn, verifyPayment);

module.exports = router;
