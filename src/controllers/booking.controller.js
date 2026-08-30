const Booking = require("../models/booking.model");
const Property = require("../models/property.model");
const Payment = require("../models/payment.model");
const mongoose = require("mongoose");
const axios = require("axios");

const createBooking = async (req, res) => {
  try {
    const { propertyId, checkIn, checkOut, guests, advancePercentage } =
      req.body;
    const userId = req.user.id;

    // Validate required fields
    if (!propertyId) {
      return res.status(400).json({ message: "Property ID is required" });
    }

    // Check if property exists and is verified
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    if (property.listingStatus !== "Verified") {
      return res
        .status(400)
        .json({ message: "Property is not available for booking" });
    }

    // Check if user is trying to book their own property
    if (property.postedBy.toString() === userId) {
      return res
        .status(400)
        .json({ message: "You cannot book your own property" });
    }

    // Determine transaction type based on property status
    const propertyStatus = property.status.toLowerCase();
    const transactionType =
      propertyStatus === "for rent" ? "ADVANCE RENT" : "ADVANCE TOKEN";

    let bookingData = {
      property: propertyId,
      user: userId,
      transactionType,
    };

    let totalPrice = 0;
    let advanceAmount = 0;
    let remainingAmount = 0;

    if (transactionType === "RENT") {
      // RENT flow - validate dates and check availability
      if (!checkIn || !checkOut) {
        return res.status(400).json({
          message:
            "Check-in and check-out dates are required for rental booking",
        });
      }

      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);

      if (checkOutDate <= checkInDate) {
        return res
          .status(400)
          .json({ message: "Check-out date must be after check-in date" });
      }

      // Check for overlapping bookings
      const overlappingBooking = await Booking.findOne({
        property: propertyId,
        transactionType: "RENT",
        status: { $in: ["pending", "confirmed"] },
        $or: [
          {
            checkIn: { $lte: checkOutDate },
            checkOut: { $gte: checkInDate },
          },
        ],
      });

      if (overlappingBooking) {
        return res
          .status(400)
          .json({ message: "Property is already booked for these dates" });
      }

      // Calculate total price
      const nights = Math.ceil(
        (checkOutDate - checkInDate) / (1000 * 60 * 60 * 24),
      );
      totalPrice = nights * property.price;

      bookingData.checkIn = checkInDate;
      bookingData.checkOut = checkOutDate;
      bookingData.guests = guests || 1;
    } else {
      // BUY_ADVANCE flow - use property sale price
      totalPrice = property.price;

      // Check for existing advance payments on this property
      const existingAdvanceBooking = await Booking.findOne({
        property: propertyId,
        transactionType: "BUY_ADVANCE",
        status: { $in: ["pending", "confirmed"] },
      });

      if (existingAdvanceBooking) {
        return res.status(400).json({
          message: "Property already has an advance payment in progress",
        });
      }
    }

    // Validate and calculate advance amount
    const minAdvancePercentage = transactionType === "RENT" ? 15 : 5;
    const validAdvancePercentage = Math.min(
      Math.max(advancePercentage || minAdvancePercentage, minAdvancePercentage),
      100,
    );
    advanceAmount = Math.round((totalPrice * validAdvancePercentage) / 100);
    remainingAmount = totalPrice - advanceAmount;

    // Validate amounts
    if (advanceAmount <= 0 || advanceAmount > totalPrice) {
      return res.status(400).json({ message: "Invalid advance amount" });
    }

    bookingData.totalPrice = totalPrice;
    bookingData.advancePercentage = validAdvancePercentage;
    bookingData.advanceAmount = advanceAmount;
    bookingData.remainingAmount = remainingAmount;

    // Create booking
    const booking = await Booking.create(bookingData);

    // Populate booking details
    await booking.populate(
      "property",
      "title type location address price images status",
    );
    await booking.populate("user", "name email");

    // Initiate payment
    const amountInPaisa = Math.round(advanceAmount * 100);

    const payment = await Payment.create({
      transactionType,
      user: userId,
      property: propertyId,
      booking: booking._id,
      amount: advanceAmount,
      status: "pending",
      paymentGateway: "khalti",
    });

    const frontendBaseUrl = (
      process.env.FRONTEND_URL || "http://localhost:5173"
    ).replace(/\/+$/, "");

    try {
      const khaltiResponse = await axios.post(
        "https://a.khalti.com/api/v2/epayment/initiate/",
        {
          return_url: `${frontendBaseUrl}/payment/success`,
          website_url: frontendBaseUrl,
          amount: amountInPaisa,
          purchase_order_id: payment._id.toString(),
          purchase_order_name:
            transactionType === "RENT"
              ? `Rental Booking - ${property.title || "Property"}`
              : `Purchase Advance - ${property.title || "Property"}`,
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

      res.status(201).json({
        message: "Booking request submitted successfully",
        booking,
        paymentUrl: khaltiResponse.data.payment_url,
        paymentId: payment._id,
      });
    } catch (paymentError) {
      console.error("Payment initiation error:", paymentError);
      // If payment fails, still return booking but without payment URL
      res.status(201).json({
        message:
          "Booking request submitted successfully (payment initiation failed)",
        booking,
        paymentError: "Failed to initiate payment",
      });
    }
  } catch (error) {
    console.error("Create Booking Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

const getUserBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const bookings = await Booking.find({ user: userId })
      .populate("property", "title type location address price images status")
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    console.error("Get User Bookings Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

const getPropertyBookings = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const userId = req.user.id;

    // Check if user owns the property
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    if (property.postedBy.toString() !== userId) {
      return res
        .status(403)
        .json({ message: "You are not authorized to view these bookings" });
    }

    const bookings = await Booking.find({ property: propertyId })
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    console.error("Get Property Bookings Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const booking = await Booking.findById(id)
      .populate("property", "title type location address price images postedBy")
      .populate("user", "name email");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check if user is authorized to view this booking
    if (
      booking.user._id.toString() !== userId &&
      booking.property.postedBy.toString() !== userId
    ) {
      return res
        .status(403)
        .json({ message: "You are not authorized to view this booking" });
    }

    res.status(200).json(booking);
  } catch (error) {
    console.error("Get Booking Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user.id;

    if (!["pending", "confirmed", "cancelled", "completed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const booking = await Booking.findById(id).populate("property");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Only property owner can confirm/cancel bookings
    if (booking.property.postedBy.toString() !== userId) {
      return res
        .status(403)
        .json({ message: "You are not authorized to update this booking" });
    }

    booking.status = status;

    if (status === "cancelled") {
      booking.cancelledAt = new Date();
      booking.cancelledBy = userId;
      booking.cancellationReason = req.body.cancellationReason || "";
      // Auto-refund payment if it was paid
      if (booking.paymentStatus === "paid") {
        booking.paymentStatus = "refunded";
      }
    }

    await booking.save();

    res
      .status(200)
      .json({ message: "Booking status updated successfully", booking });
  } catch (error) {
    console.error("Update Booking Status Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { reason } = req.body;

    const booking = await Booking.findById(id).populate("property");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check if user is authorized to cancel (booking owner or property owner)
    if (
      booking.user.toString() !== userId &&
      booking.property.postedBy.toString() !== userId
    ) {
      return res
        .status(403)
        .json({ message: "You are not authorized to cancel this booking" });
    }

    // Check if booking can be cancelled
    if (booking.status === "cancelled" || booking.status === "completed") {
      return res.status(400).json({ message: "Cannot cancel this booking" });
    }

    booking.status = "cancelled";
    booking.cancelledAt = new Date();
    booking.cancelledBy = userId;
    booking.cancellationReason = reason || "";
    // Auto-refund payment if it was paid
    if (booking.paymentStatus === "paid") {
      booking.paymentStatus = "refunded";
    }

    await booking.save();

    res
      .status(200)
      .json({ message: "Booking cancelled successfully", booking });
  } catch (error) {
    console.error("Cancel Booking Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

const updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus } = req.body;

    if (!["pending", "paid", "refunded"].includes(paymentStatus)) {
      return res.status(400).json({ message: "Invalid payment status" });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    booking.paymentStatus = paymentStatus;
    await booking.save();

    res
      .status(200)
      .json({ message: "Payment status updated successfully", booking });
  } catch (error) {
    console.error("Update Payment Status Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

const checkAvailability = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const { checkIn, checkOut } = req.query;

    // Check if property exists
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    // Only check availability for RENT properties
    const propertyStatus = property.status.toLowerCase();
    if (propertyStatus !== "for rent") {
      return res.status(200).json({
        available: true,
        bookedDates: [],
        message: "Property is for sale, not rent",
      });
    }

    // Get all confirmed and pending RENT bookings for this property
    const bookings = await Booking.find({
      property: propertyId,
      transactionType: "RENT",
      status: { $in: ["pending", "confirmed"] },
    }).select("checkIn checkOut");

    // Convert to date ranges
    const bookedDates = bookings.map((booking) => ({
      checkIn: booking.checkIn.toISOString().split("T")[0],
      checkOut: booking.checkOut.toISOString().split("T")[0],
    }));

    // If specific dates are provided, check if they're available
    let isAvailable = true;
    if (checkIn && checkOut) {
      const reqCheckIn = new Date(checkIn);
      const reqCheckOut = new Date(checkOut);

      for (const booking of bookings) {
        if (reqCheckIn < booking.checkOut && reqCheckOut > booking.checkIn) {
          isAvailable = false;
          break;
        }
      }
    }

    res.status(200).json({
      available: isAvailable,
      bookedDates,
    });
  } catch (error) {
    console.error("Check Availability Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

module.exports = {
  createBooking,
  getUserBookings,
  getPropertyBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  updatePaymentStatus,
  checkAvailability,
};
