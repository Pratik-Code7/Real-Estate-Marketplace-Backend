const axios = require("axios");
const mongoose = require("mongoose");
const Payment = require("../models/payment.model");
const Property = require("../models/property.model");
const Booking = require("../models/booking.model");

// ===============================
// INITIATE PAYMENT
// ===============================
const initiatePayment = async (req, res) => {
  try {
    const { propertyId } = req.body;

    if (!propertyId) {
      return res.status(400).json({
        success: false,
        message: "Property ID is required",
      });
    }

    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const property = await Property.findById(propertyId);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    const amount = Number(property.price);

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid property price",
      });
    }

    const amountInPaisa = Math.round(amount * 100);

    const payment = await Payment.create({
      user: userId,
      property: propertyId,
      amount,
      status: "pending",
      paymentGateway: "khalti",
    });

    const frontendBaseUrl = (
      process.env.FRONTEND_URL || "http://localhost:5173"
    ).replace(/\/+$/, "");

    const khaltiResponse = await axios.post(
      "https://a.khalti.com/api/v2/epayment/initiate/",
      {
        return_url: `${frontendBaseUrl}/payment/success`,
        website_url: frontendBaseUrl,
        amount: amountInPaisa,
        purchase_order_id: payment._id.toString(),
        purchase_order_name: `Property Payment - ${
          property.title || "Property"
        }`,
      },
      {
        headers: {
          Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    payment.paymentUrl = khaltiResponse.data.payment_url;
    payment.pidx = khaltiResponse.data.pidx;

    await payment.save();

    return res.status(200).json({
      success: true,
      message: "Payment initiated successfully",
      paymentId: payment._id,
      paymentUrl: khaltiResponse.data.payment_url,
      pidx: khaltiResponse.data.pidx,
    });
  } catch (error) {
    console.error(
      "Khalti payment initiation error:",
      error.response?.data || error.message,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to initiate payment",
      error: error.response?.data || error.message,
    });
  }
};

// ===============================
// VERIFY PAYMENT
// ===============================
const verifyPayment = async (req, res) => {
  try {
    const { pidx } = req.body;

    if (!pidx) {
      return res.status(400).json({
        success: false,
        message: "pidx is required",
      });
    }

    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    // Find payment
    const payment = await Payment.findOne({ pidx });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found",
      });
    }

    // IMPORTANT:
    // Check ownership BEFORE contacting Khalti
    if (payment.user.toString() !== req.user.id.toString()) {
      console.log("Payment ownership mismatch:", {
        paymentUser: payment.user.toString(),
        loggedInUser: req.user.id.toString(),
        paymentId: payment._id.toString(),
        pidx,
      });

      return res.status(403).json({
        success: false,
        message: "You are not allowed to verify this payment",
      });
    }

    // Idempotency
    if (payment.status === "completed") {
      await payment.populate("property", "title location price images status");

      return res.status(200).json({
        success: true,
        message: "Payment already completed",
        status: payment.status,
        paymentId: payment._id,
        transactionId: payment.transactionId,
        amount: payment.amount,
        property: payment.property,
        transactionType: payment.transactionType,
        createdAt: payment.createdAt,
        updatedAt: payment.updatedAt,
      });
    }

    // Verify with Khalti
    const khaltiResponse = await axios.post(
      "https://a.khalti.com/api/v2/epayment/lookup/",
      {
        pidx,
      },
      {
        headers: {
          Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    const khaltiPayment = khaltiResponse.data;

    console.log("Khalti verification response:", khaltiPayment);

    // Make sure Khalti returned the same pidx
    if (khaltiPayment.pidx !== pidx) {
      return res.status(400).json({
        success: false,
        message: "Payment verification mismatch",
      });
    }

    // Make sure amount matches
    if (
      Number(khaltiPayment.total_amount) !==
      Math.round(Number(payment.amount) * 100)
    ) {
      console.log("Amount mismatch:", {
        databaseAmount: payment.amount,
        khaltiAmount: khaltiPayment.total_amount,
      });

      return res.status(400).json({
        success: false,
        message: "Payment amount mismatch",
      });
    }

    // SUCCESS
    if (khaltiPayment.status === "Completed") {
      payment.status = "completed";
      payment.transactionId = khaltiPayment.transaction_id || pidx;

      await payment.save();

      // Update booking if payment is attached to a booking
      if (payment.booking) {
        const booking = await Booking.findById(payment.booking);

        if (booking) {
          booking.paymentStatus = "paid";
          booking.status = "confirmed";

          await booking.save();
        }
      }
    } else if (khaltiPayment.status === "User canceled") {
      payment.status = "cancelled";
      await payment.save();
    } else if (khaltiPayment.status === "Expired") {
      payment.status = "failed";
      await payment.save();
    } else {
      payment.status = "pending";
      await payment.save();
    }

    await payment.populate("property", "title location price images status");

    return res.status(200).json({
      success: true,
      message:
        payment.status === "completed"
          ? "Payment completed successfully"
          : `Payment status: ${payment.status}`,
      status: payment.status,
      paymentId: payment._id,
      transactionId: payment.transactionId,
      amount: payment.amount,
      property: payment.property,
      transactionType: payment.transactionType,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
    });
  } catch (error) {
    console.error(
      "Khalti verification error:",
      error.response?.data || error.message,
    );

    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
      error: error.response?.data || error.message,
    });
  }
};
// ===============================
// GET USER PAYMENTS
// ===============================
const getUserPayments = async (req, res) => {
  try {
    const userId = req.user.id;

    const payments = await Payment.find({ user: userId })
      .populate("property", "title location price images status")
      .populate(
        "booking",
        "status paymentStatus transactionType checkIn checkOut totalPrice advancePercentage advanceAmount remainingAmount",
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    console.error("Error fetching user payments:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch payments",
      error: error.message,
    });
  }
};

// ===============================
// GET ALL PAYMENTS (ADMIN)
// ===============================
const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("user", "name email phone")
      .populate("property", "title location price images status")
      .populate(
        "booking",
        "status paymentStatus transactionType checkIn checkOut totalPrice advancePercentage advanceAmount remainingAmount",
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    console.error("Error fetching all payments:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch payments",
      error: error.message,
    });
  }
};

module.exports = {
  initiatePayment,
  verifyPayment,
  getUserPayments,
  getAllPayments,
};
