const jwt = require("jsonwebtoken");
const authOwner = async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "owner" && decoded.role !== "admin") {
      return res.status(403).json({ message: "U R Not Allowed" });
    }
    req.user = decoded;
    req.user._id = decoded.id; // Add _id for consistency
    next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
  }
};
const authAdmin = async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "admin") {
      return res.status(403).json({ message: "U R Not Allowed" });
    }
    req.user = decoded;
    req.user._id = decoded.id; // Add _id for consistency
    next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
  }
};
const isLoggedIn = async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    req.user._id = decoded.id; // Add _id for consistency
    next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
  }
};
module.exports = { authOwner, isLoggedIn, authAdmin };
