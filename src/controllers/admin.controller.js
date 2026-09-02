const usermodel = require("../models/user.model");
const propertymodel = require("../models/property.model");
const favoritemodel = require("../models/favorite.model");
const bookingmodel = require("../models/booking.model");
const reviewmodel = require("../models/review.model");
const Conversation = require("../models/message.model");
const bcrypt = require("bcrypt");

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await usermodel.countDocuments();
    const totalProperties = await propertymodel.countDocuments();
    const activeListings = await propertymodel.countDocuments({
      listingStatus: "Verified",
    });

    // Calculate total views across all properties
    const properties = await propertymodel.find({});
    const totalViews = properties.reduce(
      (sum, prop) => sum + (prop.views || 0),
      0,
    );

    // For bookings, we'll use a placeholder since there's no booking model yet
    const totalBookings = 0; // This would be: await bookingmodel.countDocuments();

    // Calculate percentage changes (placeholder - would compare with previous month)
    const userChange = "12.5%";
    const propertyChange = "8.4%";
    const listingChange = "15.3%";
    const bookingChange = "10.1%";
    const viewChange = "18.7%";

    res.status(200).json({
      totalUsers,
      totalProperties,
      activeListings,
      totalBookings,
      totalViews,
      changes: {
        users: userChange,
        properties: propertyChange,
        listings: listingChange,
        bookings: bookingChange,
        views: viewChange,
      },
    });
  } catch (error) {
    console.error("Get Dashboard Stats Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Get recent properties
const getRecentProperties = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const properties = await propertymodel
      .find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("postedBy", "name email");

    const formattedProperties = properties.map((prop) => ({
      _id: prop._id,
      image: prop.images?.[0] || "",
      title: prop.title,
      location: prop.location,

      price: `Rs. ${prop.price.toLocaleString()} / ${
        prop.status === "For Rent" ? "month" : "sale"
      }`,

      listingStatus: prop.listingStatus,
      status: prop.status,
      type: prop.type,

      // Add views
      views: prop.views || 0,

      postedBy: prop.postedBy,
    }));

    res.status(200).json(formattedProperties);
  } catch (error) {
    console.error("Get Recent Properties Error:", error);

    res.status(500).json({
      message: error.message || "Server Error",
    });
  }
};
// Update property (edit)
const updateProperty = async (req, res) => {
  try {
    const { id } = req.params;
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
      listingStatus,
    } = req.body;

    const updateData = {};
    if (title) updateData.title = title;
    if (type) updateData.type = type;
    if (status) updateData.status = status;
    if (description !== undefined) updateData.description = description;
    if (price) updateData.price = price;
    if (typeof negotiable === "boolean") updateData.negotiable = negotiable;
    if (country) updateData.country = country;
    if (location) updateData.location = location;
    if (address) updateData.address = address;
    if (area) updateData.area = area;
    if (bedroom) updateData.bedroom = bedroom;
    if (bathroom) updateData.bathroom = bathroom;
    if (floors) updateData.floors = floors;
    if (parking) updateData.parking = parking;
    if (yearBuilt) updateData.yearBuilt = yearBuilt;
    if (facilities) updateData.facilities = facilities;
    if (images) updateData.images = images;
    if (listingStatus) updateData.listingStatus = listingStatus;

    const property = await propertymodel
      .findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
      .populate("postedBy", "name email");

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    res
      .status(200)
      .json({ message: "Property updated successfully", property });
  } catch (error) {
    console.error("Update Property Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Delete property
const deleteProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await propertymodel.findByIdAndDelete(id);

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    res.status(200).json({ message: "Property deleted successfully" });
  } catch (error) {
    console.error("Delete Property Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Approve property (set listing status to Verified)
const approveProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await propertymodel
      .findByIdAndUpdate(id, { listingStatus: "Verified" }, { new: true })
      .populate("postedBy", "name email");

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    res
      .status(200)
      .json({ message: "Property approved successfully", property });
  } catch (error) {
    console.error("Approve Property Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Reject property (set listing status to Rejected)
const rejectProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await propertymodel
      .findByIdAndUpdate(id, { listingStatus: "Rejected" }, { new: true })
      .populate("postedBy", "name email");

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    res
      .status(200)
      .json({ message: "Property rejected successfully", property });
  } catch (error) {
    console.error("Reject Property Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Get users by role statistics
const getUsersByRole = async (req, res) => {
  try {
    const tenants = await usermodel.countDocuments({ role: "tenant" });
    const landlords = await usermodel.countDocuments({ role: "owner" });
    const admins = await usermodel.countDocuments({ role: "admin" });
    const total = tenants + landlords + admins;

    const roleStats = [
      {
        name: "Tenants",
        value: tenants,
        percent: total ? Math.round((tenants / total) * 100) : 0,
      },
      {
        name: "Landlords",
        value: landlords,
        percent: total ? Math.round((landlords / total) * 100) : 0,
      },
      {
        name: "Admins",
        value: admins,
        percent: total ? Math.round((admins / total) * 100) : 0,
      },
    ];

    res.status(200).json({
      total,
      roles: roleStats,
    });
  } catch (error) {
    console.error("Get Users By Role Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Get all users (for admin management)
const getAllUsers = async (req, res) => {
  try {
    const users = await usermodel
      .find()
      .select("-password")
      .sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    console.error("Get All Users Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Get one user's profile and property listings for the admin detail view
const getUserDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await usermodel.findById(id).select("-password -googleId");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const properties = await propertymodel
      .find({ postedBy: id })
      .select(
        "title type status price location listingStatus views images createdAt",
      )
      .sort({ createdAt: -1 });

    const stats = properties.reduce(
      (totals, property) => {
        totals.totalViews += property.views || 0;

        if (["Verified", "Active"].includes(property.listingStatus)) {
          totals.activeListings += 1;
        } else if (property.listingStatus === "Pending") {
          totals.pendingListings += 1;
        }

        return totals;
      },
      {
        totalProperties: properties.length,
        activeListings: 0,
        pendingListings: 0,
        totalViews: 0,
      },
    );

    res.status(200).json({ user, properties, stats });
  } catch (error) {
    console.error("Get User Details Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Update user (edit)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, isVerified, phone } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (role) updateData.role = role;
    if (typeof isVerified === "boolean") updateData.isVerified = isVerified;
    if (phone) updateData.phone = phone;

    const user = await usermodel
      .findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
      .select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User updated successfully", user });
  } catch (error) {
    console.error("Update User Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await usermodel.findById(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role === "admin") {
      return res.status(403).json({ message: "Cannot delete an admin user" });
    }

    await usermodel.findByIdAndDelete(id);

    // Also delete user's properties
    await propertymodel.deleteMany({ postedBy: id });

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete User Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Verify user
const verifyUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await usermodel
      .findByIdAndUpdate(id, { isVerified: true }, { new: true })
      .select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User verified successfully", user });
  } catch (error) {
    console.error("Verify User Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Placeholder for inquiries (would need inquiry model)
const getRecentInquiries = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    // Fetch recent conversations with unread messages or recent activity
    const conversations = await Conversation.find()
      .populate("participants", "name email profilePic role")
      .populate("property", "title type location address price status images")
      .sort({ lastMessageTime: -1 })
      .limit(limit);

    // Format conversations as inquiries for the admin dashboard
    const inquiries = conversations.map((conversation) => {
      // Find the participant who is not the admin (assuming admin is checking these)
      const otherParticipant = conversation.participants.find(
        (p) => p.role !== "admin"
      ) || conversation.participants[0];

      return {
        _id: conversation._id,
        name: otherParticipant?.name || "Unknown User",
        email: otherParticipant?.email || "",
        message: conversation.lastMessage || "No message",
        property: conversation.property?.title || "General inquiry",
        propertyId: conversation.property?._id || null,
        time: conversation.lastMessageTime || conversation.createdAt,
        createdAt: conversation.createdAt,
        unreadBy: conversation.unreadBy,
        participants: conversation.participants,
      };
    });

    res.status(200).json(inquiries);
  } catch (error) {
    console.error("Get Recent Inquiries Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Get recent reviews for admin dashboard
const getRecentReviews = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const reviews = await reviewmodel
      .find()
      .populate("user", "name email")
      .populate("property", "title location")
      .sort({ createdAt: -1 })
      .limit(limit);

    const formattedReviews = reviews.map((review) => ({
      _id: review._id,
      name: review.user?.name || "Anonymous",
      review: review.comment,
      property: review.property?.title || "Unknown Property",
      rating: review.rating,
      createdAt: review.createdAt,
    }));

    res.status(200).json(formattedReviews);
  } catch (error) {
    console.error("Get Recent Reviews Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};
// Get all favorites for admin
const getAllFavorites = async (req, res) => {
  try {
    const favorites = await favoritemodel
      .find()
      .populate("property")
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(favorites);
  } catch (error) {
    console.error("Get All Favorites Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Get all bookings for admin
const getAllBookings = async (req, res) => {
  try {
    const bookings = await bookingmodel
      .find()
      .populate("property", "title location images price status")
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    console.error("Get All Bookings Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Update booking status for admin
const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const booking = await bookingmodel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate("property", "title location").populate("user", "name email phone");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.status(200).json({ message: "Booking status updated successfully", booking });
  } catch (error) {
    console.error("Update Booking Status Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Get chart data
const getChartData = async (req, res) => {
  try {
    const users = await usermodel.aggregate([
      {
        $match: {
          createdAt: { $exists: true },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            day: { $dayOfMonth: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
          "_id.day": 1,
        },
      },
    ]);

    const properties = await propertymodel.aggregate([
      {
        $match: {
          createdAt: { $exists: true },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            day: { $dayOfMonth: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
          "_id.day": 1,
        },
      },
    ]);

    const chartMap = {};

    // Users
    users.forEach((item) => {
      const { year, month, day } = item._id;
      const key = `${year}-${month}-${day}`;

      chartMap[key] = {
        date: new Date(year, month - 1, day).toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
        }),
        users: item.count,
        properties: 0,
        inquiries: 0,
        bookings: 0,
      };
    });

    // Properties
    properties.forEach((item) => {
      const { year, month, day } = item._id;
      const key = `${year}-${month}-${day}`;

      if (!chartMap[key]) {
        chartMap[key] = {
          date: new Date(year, month - 1, day).toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
          }),
          users: 0,
          properties: 0,
          inquiries: 0,
          bookings: 0,
        };
      }

      chartMap[key].properties = item.count;
    });

    const data = Object.values(chartMap);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Get Chart Data Error:", error);

    res.status(500).json({
      message: error.message || "Server Error",
    });
  }
};
module.exports = {
  getDashboardStats,
  getRecentProperties,
  getChartData,
  getUsersByRole,
  getAllUsers,
  getUserDetails,
  updateUser,
  deleteUser,
  verifyUser,
  updateProperty,
  deleteProperty,
  approveProperty,
  rejectProperty,
  getRecentInquiries,
  getRecentReviews,
  getAllFavorites,
  getAllBookings,
  updateBookingStatus,
};
