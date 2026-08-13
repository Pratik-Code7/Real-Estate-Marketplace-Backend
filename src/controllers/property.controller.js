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
      postedBy: req.user.id,
    });
    res.status(201).json({ message: "Property added successfully" });
  } catch (error) {
    console.error("Add Property Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};
const del = async (req, res) => {
  const { id } = req.params;
  await propertymodel.deleteOne({ _id: id });
  res.status(200).json({ message: "Property deleted successfully" });
};

const dis = async (req, res) => {
  const display = await propertymodel.find();
  res.status(200).json(display);
};

const getPropertyById = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await propertymodel.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { new: true },
    );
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
    const property = await propertymodel.findById(id);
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
      listingStatus: "Active",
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
};
