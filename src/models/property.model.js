const mongoose = require("mongoose");
const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
    },
    bedroom: {
      type: Number,
      required: true,
    },
    bathroom: {
      type: Number,
      required: true,
    },
    area: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["For Rent", "For Sale"],
      required: true,
    },
  },
  { timestamps: true },
);
const Property = mongoose.model("Property", propertySchema);
module.exports = Property;
