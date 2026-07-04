const favoritemodel = require("../models/favorite.model");
const add = async (req, res) => {
  const { img, title, location, price, bedroom, bathroom, area, status } =
    req.body;
  try {
    const favorite = await favoritemodel.create({
      img,
      title,
      location,
      price,
      bedroom,
      bathroom,
      area,
      status,
    });
    res.status(201).json({ message: "Favorite added successfully", favorite });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error adding favorite", error: error.message });
  }
};
const del = async (req, res) => {
  const { id } = req.params;
  await favoritemodel.deleteOne({ _id: id });
  res.status(200).json({ message: "Favorite deleted successfully" });
};
const dis = async (req, res) => {
  const display = await favoritemodel.find();
  res.status(200).json(display);
};
module.exports = { add, del, dis };
