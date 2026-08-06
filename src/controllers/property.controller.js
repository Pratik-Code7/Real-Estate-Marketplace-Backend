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
    const imageUrls = images?.map(img => img.url || img);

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

module.exports = {
  add,
  del,
  dis,
  getPropertyById,
};
