const mongoose = require("mongoose");
const propertymodel = require("../models/property.model");
const add = async (req, res) => {
  try {
    const {
      title,
      type,
      status,
      description,
      price,
      negotiable,
      country,
      location,
      address,
      area,
      bedroom,
      bathroom,
      floors,
      parking,
      yearBuilt,
      facilities,
      images,
      coordinates,
    } = req.body;

    // Convert images array of objects to array of URLs
    const imageUrls = images?.map((img) => img.url || img);

    await propertymodel.create({
      title,
      type,
      status,
      description,
      price,
      negotiable: negotiable === "Yes",
      country,
      location,
      address,
      area,
      bedroom,
      bathroom,
      floors,
      parking,
      yearBuilt,
      facilities,
      images: imageUrls,
      coordinates: coordinates?.lat && coordinates?.lng ? coordinates : undefined,
      postedBy: req.user.id,
      // Listings must be reviewed by an admin before they are published.
      listingStatus: "Pending",
    });
    res.status(201).json({ message: "Property submitted for admin approval" });
  } catch (error) {
    console.error("Add Property Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};
const del = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await propertymodel.findById(id);

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    await propertymodel.deleteOne({ _id: id });
    res.status(200).json({ message: "Property deleted successfully" });
  } catch (error) {
    console.error("Delete Property Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

const dis = async (req, res) => {
  try {
    const { location, propertyType, price } = req.query;

    const query = {};

    // Filter by location (text search - case insensitive)
    if (location && location.trim() !== "") {
      query.location = { $regex: location, $options: "i" };
    }

    // Filter by property type
    if (propertyType && propertyType !== "All") {
      query.type = propertyType;
    }

    // Filter by price
    if (price && !isNaN(Number(price))) {
      const priceValue = Number(price);
      query.price = { $lte: priceValue };
    }

    console.log("Search query:", query); // Debug log
    const properties = await propertymodel.find(query).sort({ createdAt: -1 });
    console.log("Found properties:", properties.length); // Debug log
    res.status(200).json(properties);
  } catch (error) {
    console.error("List Properties Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

const getPropertyById = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await propertymodel.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { new: true },
    ).populate("postedBy", "name email role");
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }
    res.status(200).json(property);
  } catch (error) {
    console.error("Get Property Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

const getPropertyByIdWithoutIncrement = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await propertymodel.findById(id).populate("postedBy", "name email role");
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }
    res.status(200).json(property);
  } catch (error) {
    console.error("Get Property Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};
const myProperty = async (req, res) => {
  try {
    const userId = req.user.id;
    const properties = await propertymodel.find({ postedBy: userId });
    res.status(200).json(properties);
  } catch (error) {
    console.error("My Property Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};
const getActiveListings = async (req, res) => {
  try {
    const activeListings = await propertymodel.countDocuments({
      postedBy: req.user.id,
      listingStatus: "Verified",
    });

    res.status(200).json({
      activeListings,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error counting active listings",
      error: error.message,
    });
  }
};
const getTotalProperties = async (req, res) => {
  try {
    const totalProperties = await propertymodel.countDocuments({
      postedBy: req.user.id,
    });

    res.status(200).json({
      totalProperties,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error counting properties",
      error: error.message,
    });
  }
};

const getTotalViews = async (req, res) => {
  try {
    const result = await propertymodel.aggregate([
      {
        $match: {
          postedBy: new mongoose.Types.ObjectId(req.user.id),
        },
      },
      {
        $group: {
          _id: null,
          totalViews: { $sum: "$views" },
        },
      },
    ]);

    const totalViews = result.length > 0 ? result[0].totalViews : 0;

    res.status(200).json({
      totalViews,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error counting views",
      error: error.message,
    });
  }
};

const getLocations = async (req, res) => {
  try {
    const locations = await propertymodel.distinct("location");
    // Filter out any null or empty locations, and sort alphabetically
    const validLocations = locations.filter(loc => loc && loc.trim() !== "").sort();
    res.status(200).json(validLocations);
  } catch (error) {
    console.error("Get Locations Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

module.exports = {
  add,
  del,
  dis,
  getPropertyById,
  getPropertyByIdWithoutIncrement,
  myProperty,
  getActiveListings,
  getTotalProperties,
  getTotalViews,
  getLocations,
};
