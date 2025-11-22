// controllers/userAuthController.js
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { sendOtp, verifyOtp } = require("../services/otpService");
const User = require("../models/User");
const config = require("../config/app");
const Otp = require("../models/Otp");
const blacklistedTokens = require("../models/blacklistedTokens");
const Plan = require("../models/Plan");
const UserSubscription = require("../models/UserSubscription");

const generateToken = (payload) => {
  if (!config.JWT_SECRET) {
    throw new Error("Missing JWT_SECRET in environment variables");
  }
  return jwt.sign(payload, config.JWT_SECRET, {
    expiresIn: config.expiresIn || "7d",
  });
};

// Request For Otp
exports.requestOtp = async (req, res) => {
  try {
    const { email } = req.body;
    // Check if email is already used
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use" });
    }
    const existingOtp = await Otp.findOne({
      email,
      expiresAt: { $gt: new Date() },
    });

    if (existingOtp) {
      return res.status(400).json({
        status: false,
        message: "OTP already sent. Please wait before requesting again.",
      });
    }

    let subject = `Verification Code`;
    await sendOtp({ email, subject });
    res.status(200).json({ status: true, message: "OTP sent to email" });
  } catch (error) {
    res.status(500).json({ status: false, error: "Failed to send OTP" });
  }
};

// Register User
exports.registerUser = async (req, res) => {
  try {
    const { email, password, otp } = req.body;

    // Validate inputs
    if (!email || !password || !otp) {
      return res
        .status(400)
        .json({ message: "email, password and otp are required" });
    }
    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered." });
    }

    // Verify OTP
    const isValid = await verifyOtp(email, otp);
    // if (!isValid) {
    //   return res
    //     .status(400)
    //     .json({ status: false, error: "Invalid or expired OTP" });
    // }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new User({
      email,
      password: hashedPassword,
    });
    await newUser.save();

    // Generate token
    const token = generateToken({ id: newUser._id, email: newUser.email });

    const defaultPlan = await Plan.findOne({ isDefault: true });

    if (!defaultPlan) return;
    const startDate = new Date();
    const endDate = new Date(
      startDate.getTime() + defaultPlan.durationDays * 24 * 60 * 60 * 1000
    );

    await UserSubscription.create({
      userId: newUser._id,
      planId: defaultPlan._id,
      startDate,
      endDate,
    });

    res.status(201).json({
      status: true,
      message: "User registered successfully",
      data: newUser,
      token,
    });
  } catch (error) {
    console.log("❌ registerUser error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update User Profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const updates = { ...req.body };

    delete updates.email;
    delete updates.password;

    updates.lastActivity = new Date();

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ status: false, message: "User not found" });
    }

    // Loop over updates
    for (const key in updates) {
      if (Array.isArray(updates[key])) {
        // Merge arrays without duplicates
        user[key] = Array.from(
          new Set([...(user[key] || []), ...updates[key]])
        );
      } else if (typeof updates[key] === "object" && updates[key] !== null) {
        // Deep merge for nested objects
        user[key] = { ...(user[key] || {}), ...updates[key] };
      } else {
        // Overwrite scalars
        user[key] = updates[key];
      }
    }

    const requiredFields = [
      "name",
      "email",
      "gender",
      "height_cm",
      "heightUnit",
      "weight_kg",
      "weightUnit",
      "targetWeight",
      "targetWeightUnit",
      "dietaryPreferences",
      "healthGoals",
      "activityLevel",
      "weeklyWorkoutFrequency",
      "workoutLocation",
      "restaurantMealsPerWeek",
      "cookingFor",
      "healthConditions",
      "dietsTried",
      "tastePrefrence",
    ];
    let isComplete = true;
    for (const field of requiredFields) {
      const value = user[field];
      if (
        value === undefined ||
        value === null ||
        (typeof value === "string" && value.trim() === "") ||
        (Array.isArray(value) && value.length === 0)
      ) {
        isComplete = false;
        break;
      }
    }
    // Update isProfileComplet
    user.isProfileComplete = isComplete;

    await user.save();

    res.status(200).json({
      status: true,
      message: "Profile updated successfully",
      data: user.toObject({
        versionKey: false,
        transform: (_, ret) => {
          delete ret.password;
          return ret;
        },
      }),
    });
  } catch (error) {
    res
      .status(500)
      .json({ status: false, message: "Server error", error: error.message });
  }
};

// Login User
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // 1️⃣ Clean old blacklisted tokens (expired ones) for this user
    await blacklistedTokens.deleteMany({ expiresAt: { $lt: new Date() } });

    // 2️⃣ Generate new token
    const token = generateToken({ id: user._id, email: user.email });

    res.status(200).json({
      status: true,
      code: 200,
      token,
      message: "Login successful",
      data: user.toObject({
        versionKey: false,
        transform: (_, ret) => {
          delete ret.password;
          return ret;
        },
      }),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 🔹 UPDATED: Logout User with token blacklisting
exports.logoutUser = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(400).json({ message: "Token required for logout" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.decode(token);
    // Save token in blacklist until it expires
    await blacklistedTokens.create({
      token,
      expiresAt: new Date(decoded.exp * 1000),
    });

    return res.status(200).json({ status: true, message: "Logout successful" });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Server error",
    });
  }
};

// Change Password
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;

  // Validate new passwords
  if (!newPassword || !confirmNewPassword) {
    return res.status(400).json({
      status: false,
      message: "New password and confirm password are required.",
    });
  }
  if (newPassword !== confirmNewPassword) {
    return res.status(400).json({
      status: false,
      message: "New password and confirm password do not match.",
    });
  }
  if (!currentPassword) {
    return res
      .status(400)
      .json({ status: false, message: "Current password is required." });
  }

  try {
    const user = await User.findById(req.user._id);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch)
      return res
        .status(400)
        .json({ status: false, message: "Current password is incorrect." });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    return res.status(200).json({
      status: true,
      message: "Password changed successfully.",
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// Check User Authentication
exports.userAuthentication = async (req, res) => {
  try {
    const { user } = req;
    if (!user) {
      return res.status(401).json({
        status: false,
        code: 401,
        message: "Unauthorized: User authentication failed",
      });
    }

    res.status(200).json({
      status: true,
      code: 200,
      message: "User authenticated successfully",
      data: {
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
