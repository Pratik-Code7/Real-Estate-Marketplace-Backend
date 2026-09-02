const Review = require("../models/review.model");
const Property = require("../models/property.model");

// Create a review
const createReview = async (req, res) => {
  try {
    const { propertyId, rating, comment } = req.body;
    const userId = req.user._id;

    // Check if property exists
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    // Check if user is the property owner
    if (property.postedBy.toString() === userId.toString()) {
      return res.status(400).json({ message: "You cannot review your own property" });
    }

    // Check if user already reviewed this property
    const existingReview = await Review.findOne({
      property: propertyId,
      user: userId,
    });

    if (existingReview) {
      return res.status(400).json({ message: "You have already reviewed this property" });
    }

    const review = await Review.create({
      property: propertyId,
      user: userId,
      rating,
      comment,
    });

    const populatedReview = await Review.findById(review._id)
      .populate("user", "name email")
      .populate("property", "title");

    res.status(201).json(populatedReview);
  } catch (error) {
    console.error("Create Review Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Get all reviews for a property
const getPropertyReviews = async (req, res) => {
  try {
    const { propertyId } = req.params;

    const reviews = await Review.find({ property: propertyId })
      .populate("user", "name email profilePic")
      .sort({ createdAt: -1 });

    res.status(200).json(reviews);
  } catch (error) {
    console.error("Get Property Reviews Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Get a single review by ID
const getReviewById = async (req, res) => {
  try {
    const { id } = req.params;

    const review = await Review.findById(id)
      .populate("user", "name email")
      .populate("property", "title");

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    res.status(200).json(review);
  } catch (error) {
    console.error("Get Review Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Update a review
const updateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user._id;

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    // Check if user owns the review
    if (review.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: "You can only update your own review" });
    }

    if (rating !== undefined) review.rating = rating;
    if (comment !== undefined) review.comment = comment;

    await review.save();

    const updatedReview = await Review.findById(id)
      .populate("user", "name email")
      .populate("property", "title");

    res.status(200).json(updatedReview);
  } catch (error) {
    console.error("Update Review Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Delete a review
const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    // Check if user owns the review or is admin
    if (review.user.toString() !== userId.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only delete your own review" });
    }

    await Review.findByIdAndDelete(id);

    res.status(200).json({ message: "Review deleted successfully" });
  } catch (error) {
    console.error("Delete Review Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Get all reviews (admin only)
const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name email profilePic")
      .populate("property", "title location")
      .sort({ createdAt: -1 });

    res.status(200).json(reviews);
  } catch (error) {
    console.error("Get All Reviews Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

module.exports = {
  createReview,
  getPropertyReviews,
  getReviewById,
  updateReview,
  deleteReview,
  getAllReviews,
};
