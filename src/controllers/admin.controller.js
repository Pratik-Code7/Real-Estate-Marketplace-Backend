const usermodel = require("../models/user.model");
const propertymodel = require("../models/property.model");
const bcrypt = require("bcrypt");

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await usermodel.countDocuments();
    const totalProperties = await propertymodel.countDocuments();
    const activeListings = await propertymodel.countDocuments({ listingStatus: "Active" });
    
    // Calculate total views across all properties
    const properties = await propertymodel.find({});
    const totalViews = properties.reduce((sum, prop) => sum + (prop.views || 0), 0);
    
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
      price: `Rs. ${prop.price.toLocaleString()} / ${prop.status === "For Rent" ? "month" : "sale"}`,
      status: prop.listingStatus,
      type: prop.type,
      postedBy: prop.postedBy,
    }));

    res.status(200).json(formattedProperties);
  } catch (error) {
    console.error("Get Recent Properties Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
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
    if (typeof negotiable === 'boolean') updateData.negotiable = negotiable;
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

    const property = await propertymodel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate("postedBy", "name email");

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    res.status(200).json({ message: "Property updated successfully", property });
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

// Approve property (set listing status to Active)
const approveProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await propertymodel.findByIdAndUpdate(
      id,
      { listingStatus: "Active" },
      { new: true }
    ).populate("postedBy", "name email");

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    res.status(200).json({ message: "Property approved successfully", property });
  } catch (error) {
    console.error("Approve Property Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Reject property (set listing status to Inactive)
const rejectProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await propertymodel.findByIdAndUpdate(
      id,
      { listingStatus: "Inactive" },
      { new: true }
    ).populate("postedBy", "name email");

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    res.status(200).json({ message: "Property rejected successfully", property });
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
      { name: "Tenants", value: tenants, percent: total ? Math.round((tenants / total) * 100) : 0 },
      { name: "Landlords", value: landlords, percent: total ? Math.round((landlords / total) * 100) : 0 },
      { name: "Admins", value: admins, percent: total ? Math.round((admins / total) * 100) : 0 },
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
    const users = await usermodel.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    console.error("Get All Users Error:", error);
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
    if (typeof isVerified === 'boolean') updateData.isVerified = isVerified;
    if (phone) updateData.phone = phone;

    const user = await usermodel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select("-password");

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
    const user = await usermodel.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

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
    const user = await usermodel.findByIdAndUpdate(
      id,
      { isVerified: true },
      { new: true }
    ).select("-password");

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
    // Placeholder data - would come from inquiry model
    const inquiries = [
      {
        name: "Bikash Thapa",
        property: "Modern Apartment in Lazimpat",
        message: "Looking for 2BHK apartment",
        time: "10 mins ago",
      },
      {
        name: "Srijana Gurung",
        property: "Beautiful House in Pokhara",
        message: "Is this property still available?",
        time: "1 hour ago",
      },
    ];
    res.status(200).json(inquiries);
  } catch (error) {
    console.error("Get Recent Inquiries Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Placeholder for reviews (would need review model)
const getRecentReviews = async (req, res) => {
  try {
    // Placeholder data - would come from review model
    const reviews = [
      {
        name: "Sushil K.",
        review: "Great platform! Found a perfect tenant quickly.",
        property: "Modern Apartment in Lazimpat",
        rating: 5,
      },
      {
        name: "Aarati P.",
        review: "Very useful and easy to use.",
        property: "Beautiful House in Pokhara",
        rating: 4,
      },
    ];
    res.status(200).json(reviews);
  } catch (error) {
    console.error("Get Recent Reviews Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

module.exports = {
  getDashboardStats,
  getRecentProperties,
  getUsersByRole,
  getAllUsers,
  updateUser,
  deleteUser,
  verifyUser,
  updateProperty,
  deleteProperty,
  approveProperty,
  rejectProperty,
  getRecentInquiries,
  getRecentReviews,
};
