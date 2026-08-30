const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    transactionType: {
      type: String,
      enum: ["RENT", "BUY_ADVANCE"],
      required: true,
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    checkIn: {
      type: Date,
      required: function () {
        return this.transactionType === "RENT";
      },
    },
    checkOut: {
      type: Date,
      required: function () {
        return this.transactionType === "RENT";
      },
    },
    guests: {
      type: Number,
      required: function () {
        return this.transactionType === "RENT";
      },
      min: 1,
      default: 1,
    },
    specialRequests: {
      type: String,
      trim: true,
      default: "",
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    advancePercentage: {
      type: Number,
      min: 1,
      max: 100,
      default: 15,
    },
    advanceAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    remainingAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded"],
      default: "pending",
    },
    cancelledAt: {
      type: Date,
    },
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    cancellationReason: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true },
);

// Index for efficient queries
bookingSchema.index({ property: 1, user: 1 });
bookingSchema.index({ user: 1, status: 1 });
bookingSchema.index({ property: 1, status: 1 });

// Pre-save middleware to validate dates (only for RENT transactions)
bookingSchema.pre("save", function () {
  if (this.transactionType === "RENT" && this.checkOut <= this.checkIn) {
    throw new Error("Check-out date must be after check-in date");
  }
});

const Booking = mongoose.model("Booking", bookingSchema);
module.exports = Booking;
