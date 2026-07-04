const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const connectDB = require("./db/db");
connectDB();
app.use(cookieParser());
app.use(express.json());

const authRoutes = require("./routes/auth.route");
const FavRoutes = require("./routes/favorite.route");
// const PropertyRoutes = require("./routes/Property.route");
app.use("/api/auth", authRoutes);
app.use("/api/favorites", FavRoutes);
// app.use("/api/properties", PropertyRoutes);

module.exports = app;
