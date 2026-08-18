const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["Apartment", "House", "Villa", "Office"],
      required: true,
    },
    status: {
      type: String,
      enum: ["For Sale", "For Rent"],
      required: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },

    // Pricing
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    negotiable: {
      type: Boolean,
      default: false,
    },

    // Location
    country: {
      type: String,
      trim: true,
      default: "",
    },
    location: {
      type: String, // City, e.g. Kathmandu, Pokhara
      required: true,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
      default: "",
    },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },

    // Property details
    area: {
      type: Number,
      min: 0,
    },
    bedroom: {
      type: Number,
      min: 0,
    },
    bathroom: {
      type: Number,
      min: 0,
    },
    floors: {
      type: Number,
      min: 0,
    },
    parking: {
      type: Number,
      min: 0,
    },
    yearBuilt: {
      type: Number,
      min: 1800,
      max: new Date().getFullYear(),
    },

    // Facilities / amenities
    facilities: {
      type: [String],
      default: [],
    },

    // Media
    images: {
      type: [String],
      required: true,
    },

    // Analytics
    views: {
      type: Number,
      default: 0,
    },

    // Ownership
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    listingStatus: {
      type: String,
      enum: ["Pending", "Verified", "Rejected"],
      default: "Pending",
    },
  },
  { timestamps: true },
);

// Common query patterns: filtering by location/type/status, and price range sorting

const Property = mongoose.model("Property", propertySchema);
module.exports = Property;
