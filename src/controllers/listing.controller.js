const Property = require("../models/property.model");

const getAllProperties = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 6;
    const offset = parseInt(req.query.offset) || 0;

    const properties = await Property.find()
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(limit);

    const totalCount = await Property.countDocuments();

    res.status(200).json({
      success: true,
      count: properties.length,
      total: totalCount,
      hasMore: offset + properties.length < totalCount,
      properties,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const searchProperties = async (req, res) => {
  try {
    const { location, propertyType, price, bedrooms, bathrooms, facilities } =
      req.query;

    let filter = {};

    // Location (case-insensitive)
    if (location) {
      filter.location = {
        $regex: location,
        $options: "i",
      };
    }

    // Property Type
    if (propertyType && propertyType !== "All") {
      filter.type = propertyType;
    }

    // Maximum Price
    if (price) {
      filter.price = {
        $lte: Number(price),
      };
    }

    // Bedrooms
    if (bedrooms && bedrooms !== "Any") {
      filter.bedroom = Number(bedrooms);
    }

    // Bathrooms
    if (bathrooms && bathrooms !== "Any") {
      filter.bathroom = Number(bathrooms);
    }

    // Facilities
    if (facilities) {
      filter.facilities = {
        $all: facilities.split(","),
      };
    }

    const properties = await Property.find(filter);
    res.status(200).json({
      success: true,
      count: properties.length,
      properties,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
module.exports = { searchProperties, getAllProperties };
