const favoritemodel = require("../models/favorite.model");
const Property = require("../models/property.model");
const add = async (req, res) => {
  const { propertyId } = req.body;

  try {
    const exists = await favoritemodel.findOne({
      user: req.user.id,
      property: propertyId,
    });

    if (exists) {
      return res.status(400).json({
        message: "Property is already in favorites",
      });
    }

    const favorite = await favoritemodel.create({
      user: req.user.id,
      property: propertyId,
    });

    res.status(201).json({
      message: "Favorite added successfully",
      favorite,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error adding favorite",
      error: error.message,
    });
  }
};

const del = async (req, res) => {
  const { id } = req.params;
  try {
    await favoritemodel.deleteOne({ _id: id, user: req.user.id });
    res.status(200).json({ message: "Favorite deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting favorite", error: error.message });
  }
};

const dis = async (req, res) => {
  try {
    const favorites = await favoritemodel
      .find({ user: req.user.id })
      .populate("property");
    res.status(200).json(favorites);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching favorites", error: error.message });
  }
};

const getTotalLikes = async (req, res) => {
  try {
    const properties = await Property.find({
      postedBy: req.user.id,
    }).select("_id");

    const propertyIds = properties.map((property) => property._id);

    const totalLikes = await favoritemodel.countDocuments({
      property: { $in: propertyIds },
    });

    res.status(200).json({
      totalLikes,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error counting favorites",
      error: error.message,
    });
  }
};
const checkFavorite = async (req, res) => {
  const { propertyId } = req.params;
  try {
    const favorite = await favoritemodel.findOne({
      user: req.user.id,
      property: propertyId,
    });
    res.status(200).json({ isFavorite: !!favorite, favoriteId: favorite?._id });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error checking favorite", error: error.message });
  }
};

const removeByProperty = async (req, res) => {
  const { propertyId } = req.params;
  try {
    await favoritemodel.deleteOne({
      user: req.user.id,
      property: propertyId,
    });
    res.status(200).json({ message: "Favorite removed successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error removing favorite", error: error.message });
  }
};

module.exports = {
  add,
  del,
  dis,
  checkFavorite,
  removeByProperty,
  getTotalLikes,
};
