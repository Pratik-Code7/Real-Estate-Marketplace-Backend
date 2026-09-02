const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");
dotenv.config();
const { OAuth2Client } = require("google-auth-library");
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const usermodel = require("../models/user.model");
const propertymodel = require("../models/property.model");
const favoritemodel = require("../models/favorite.model");
const isProduction = process.env.NODE_ENV === "production";
const cookieOptions = {
  httpOnly: true,
  sameSite: isProduction ? "none" : "lax",
  secure: isProduction,
  maxAge: 60 * 60 * 1000,
};

const register = async (req, res) => {
  const { name, email, password, role } = req.body;

  // 1. Full Name Validation
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ message: "Full name must be at least 2 characters long" });
  }
  const nameRegex = /^[a-zA-Z\s]+$/;
  if (!nameRegex.test(name.trim())) {
    return res.status(400).json({ message: "Full name can only contain letters and spaces" });
  }

  // 2. Email Validation
  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return res.status(400).json({ message: "Please enter a valid email address" });
  }

  try {
    // Check if email already exists
    const existingUser = await usermodel.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ message: "An account with this email already exists" });
    }

    // 3. Password Validation
    if (!password || password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message: "Password must contain at least one uppercase letter, one lowercase letter, and one number",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await usermodel.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role,
    });

    // Auto-login user after registration
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );

    res.cookie("token", token, cookieOptions);

    res.status(201).json({ message: "User registered successfully", user, token });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error registering user", error: error.message });
  }
};
const login = async (req, res) => {
  const { email, password, role } = req.body;
  try {
    const user = await usermodel.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    if (user.provider === "google") {
      return res.status(400).json({
        message:
          "This account uses Google Sign-In. Please continue with Google.",
      });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );
    res.cookie("token", token, cookieOptions);
    res.status(200).json({ message: "User logged in successfully", user });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error logging in user", error: error.message });
  }
};
const googleLogin = async (req, res) => {
  try {
    const { access_token } = req.body;

    // 1. fetch user info from Google
    const response = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      },
    );

    const payload = await response.json();

    const { sub, name, email, picture } = payload;

    // 2. find or create user
    let user = await usermodel.findOne({ email });

    if (!user) {
      user = await usermodel.create({
        name,
        email,
        googleId: sub,
        profilePic: picture,
        provider: "google",
        isVerified: true,
      });
    }

    // 3. create JWT
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );

    res.cookie("token", token, cookieOptions);

    return res.status(200).json({
      message: "Google login successful",
      token,
      user,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Google login failed",
      error: error.message,
    });
  }
};
const getMe = async (req, res) => {
  try {
    const user = await usermodel.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ user });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching user", error: error.message });
  }
};
const logout = (req, res) => {
  res.clearCookie("token", cookieOptions);

  res.status(200).json({
    message: "Logged out successfully",
  });
};
const admin = async (req, res) => {
  try {
    const users = await usermodel.findById(req.user.id);
    const properties = await propertymodel.find({ postedBy: req.user.id });
    const favorites = await favoritemodel.find({ user: req.user.id });
    res.status(200).json({ users, properties, favorites });
  } catch (error) {
    console.error("Admin Dashboard Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone, email } = req.body;
    const userId = req.user.id;

    // Find user
    const user = await usermodel.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Dynamic field updates
    const updateData = {};
    let hasUpdates = false;

    // Validate and update name
    if (name !== undefined && name !== user.name) {
      if (!name || name.trim().length < 2) {
        return res.status(400).json({ message: "Full name must be at least 2 characters long" });
      }
      const nameRegex = /^[a-zA-Z\s]+$/;
      if (!nameRegex.test(name.trim())) {
        return res.status(400).json({ message: "Full name can only contain letters and spaces" });
      }
      updateData.name = name.trim();
      hasUpdates = true;
    }

    // Validate and update phone
    if (phone !== undefined && phone !== user.phone) {
      if (phone && phone.trim()) {
        const phoneRegex = /^[0-9+\-\s()]+$/;
        if (!phoneRegex.test(phone.trim())) {
          return res.status(400).json({ message: "Invalid phone number format" });
        }
        updateData.phone = phone.trim();
        hasUpdates = true;
      } else {
        updateData.phone = '';
        hasUpdates = true;
      }
    }

    // Email updates (only for local accounts)
    if (email !== undefined && email !== user.email) {
      if (user.provider === 'google') {
        return res.status(400).json({ message: "Cannot change email for Google accounts" });
      }
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        return res.status(400).json({ message: "Please enter a valid email address" });
      }
      
      // Check if email already exists
      const existingUser = await usermodel.findOne({ 
        email: email.toLowerCase().trim(),
        _id: { $ne: userId }
      });
      
      if (existingUser) {
        return res.status(400).json({ message: "This email is already in use" });
      }
      
      updateData.email = email.toLowerCase().trim();
      hasUpdates = true;
    }

    if (!hasUpdates) {
      return res.status(400).json({ message: "No changes to update" });
    }

    // Apply updates
    Object.assign(user, updateData);
    await user.save();

    // Return updated user without password
    const updatedUser = await usermodel.findById(userId).select('-password');
    
    res.status(200).json({ 
      message: "Profile updated successfully",
      user: updatedUser,
      updatedFields: Object.keys(updateData)
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

module.exports = { register, login, googleLogin, getMe, logout, admin, updateProfile };
