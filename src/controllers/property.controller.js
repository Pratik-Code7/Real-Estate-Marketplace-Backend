const propertymodel = require("../models/property.model");
const add = async (req, res) => {
  const { title, location, price, bedroom, bathroom, area, status } = req.body;
  await propertymodel.create({
    title,
    location,
    price,
    bedroom,
    bathroom,
    area,
    status,
  });
  res.status(201).json({ message: "Property added successfully" });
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
module.exports = {
  add,
  del,
  dis,
};
