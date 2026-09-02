const express = require("express");
const cors = require("cors");
const path = require("path");
const app = express();
const cookieParser = require("cookie-parser");
const connectDB = require("./db/db");
connectDB();
app.set("trust proxy", 1);
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : ["http://localhost:5173", "http://localhost:3000"],
    // origin: "*",
    credentials: true,
  }),
);
app.use(express.static(path.join(__dirname, "../public")));
const authRoutes = require("./routes/auth.route");
const FavRoutes = require("./routes/favorite.route");
const listingRoute = require("./routes/listing.route");
const PropertyRoutes = require("./routes/property.route");
const adminRoutes = require("./routes/admin.route");
const messageRoutes = require("./routes/message.route");
const paymentRoute = require("./routes/payment.route");
const bookingRoute = require("./routes/booking.route");
const reviewRoute = require("./routes/review.route");
app.use("/api/listing", listingRoute);
app.use("/api/auth", authRoutes);
app.use("/api/payment", paymentRoute);
const uploadRoute = require("./routes/upload.route");

app.use("/api", uploadRoute);
app.use("/api/favorites", FavRoutes);
app.use("/api/property", PropertyRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/bookings", bookingRoute);
app.use("/api/reviews", reviewRoute);

app.get(/^(?!\/api(?:\/|$)).*/, (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

module.exports = app;
