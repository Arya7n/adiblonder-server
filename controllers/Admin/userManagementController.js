const Chat = require("../../models/Chat");
const TokenUsage = require("../../models/TokenUsage");
const User = require("../../models/User");
const UserSubscription = require("../../models/UserSubscription");
const { craeteSubscription } = require("../../services/subscriptionService");
const {
  validDietaryPreferences,
  validHealthGoals,
  emailRegex,
  passwordRegex,
} = require("../../utils/validations");

exports.getAllUsers = async (req, res) => {
  try {
    let {
      page = 1,
      limit = 20,
      search = "",
      chatSidebar = false,
      sortField = "createdAt",
      sortOrder = "desc",
    } = req.query;

    if (chatSidebar) sortField = `lastActivity`;
    const skip = (page - 1) * limit;
    const limitNum = parseInt(limit);

    // Build search filter
    const matchStage = {};
    if (search) {
      matchStage.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phoneNumber: { $regex: search, $options: "i" } },
      ];
    }

    // Date at UTC start of today for todayChatCount and token usage lookup
    const todayStartUTC = new Date(new Date().setUTCHours(0, 0, 0, 0));
    const todayEndUTC = new Date(new Date().setUTCHours(23, 59, 59, 999));

    // Aggregation pipeline
    const pipeline = [
      { $match: matchStage },

      // Lookup total chat count per user with userMessage present
      {
        $lookup: {
          from: "chats",
          let: { userId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$userId", "$$userId"] },
                userMessage: { $exists: true, $ne: null },
              },
            },
            { $count: "chatCount" },
          ],
          as: "chatCountData",
        },
      },

      // Lookup today chat count per user with userMessage present and createdAt >= today
      {
        $lookup: {
          from: "chats",
          let: { userId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$userId", "$$userId"] },
                userMessage: { $exists: true, $ne: null },
                createdAt: { $gte: todayStartUTC },
              },
            },
            { $count: "todayChatCount" },
          ],
          as: "todayChatCountData",
        },
      },

      // Lookup the latest chat per user (last message & timestamp)
      {
        $lookup: {
          from: "chats",
          let: { userId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$userId", "$$userId"] } } },
            { $sort: { timestamp: -1 } },
            { $limit: 1 },
            { $project: { _id: 0, userMessage: 1, aiReply: 1, timestamp: 1 } },
          ],
          as: "lastMessageData",
        },
      },

      // Lookup total token usage for user
      {
        $lookup: {
          from: "tokenusages",
          let: { userId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$userId", "$$userId"] } } },
            {
              $group: {
                _id: null,
                totalPromptTokens: { $sum: "$promptTokens" },
                totalCompletionTokens: { $sum: "$completionTokens" },
                totalTokens: { $sum: "$totalTokens" },
                totalCost: { $sum: "$cost" },
              },
            },
          ],
          as: "tokenUsageData",
        },
      },

      // Lookup today's token usage for user
      {
        $lookup: {
          from: "tokenusages",
          let: { userId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$userId", "$$userId"] },
                createdAt: { $gte: todayStartUTC, $lte: todayEndUTC },
              },
            },
            {
              $group: {
                _id: null,
                todayTotalTokens: { $sum: "$totalTokens" },
                todayTotalCost: { $sum: "$cost" },
              },
            },
          ],
          as: "todayTokenUsageData",
        },
      },

      {
        $lookup: {
          from: "usersubscriptions",
          let: { userId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$userId", "$$userId"] },
                isActive: true,
                endDate: { $gte: new Date() },
              },
            },
            {
              $lookup: {
                from: "subscriptionplans",
                localField: "planId",
                foreignField: "_id",
                as: "plan",
              },
            },
            { $unwind: { path: "$plan", preserveNullAndEmptyArrays: true } },
          ],
          as: "subscriptions",
        },
      },
      // Keep subscriptions as array or flatten
      {
        $unwind: { path: "$subscriptions", preserveNullAndEmptyArrays: true },
      },

      // Add all fields including chat counts, token usage, and last message data
      {
        $addFields: {
          chatCount: {
            $ifNull: [{ $arrayElemAt: ["$chatCountData.chatCount", 0] }, 0],
          },
          todayChatCount: {
            $ifNull: [
              { $arrayElemAt: ["$todayChatCountData.todayChatCount", 0] },
              0,
            ],
          },

          // Token usage fields
          totalPromptTokens: {
            $ifNull: [
              { $arrayElemAt: ["$tokenUsageData.totalPromptTokens", 0] },
              0,
            ],
          },
          totalCompletionTokens: {
            $ifNull: [
              { $arrayElemAt: ["$tokenUsageData.totalCompletionTokens", 0] },
              0,
            ],
          },
          totalTokens: {
            $ifNull: [{ $arrayElemAt: ["$tokenUsageData.totalTokens", 0] }, 0],
          },
          totalCost: {
            $ifNull: [{ $arrayElemAt: ["$tokenUsageData.totalCost", 0] }, 0],
          },
          todayTotalTokens: {
            $ifNull: [
              { $arrayElemAt: ["$todayTokenUsageData.todayTotalTokens", 0] },
              0,
            ],
          },
          todayTotalCost: {
            $ifNull: [
              { $arrayElemAt: ["$todayTokenUsageData.todayTotalCost", 0] },
              0,
            ],
          },

          lastMessage: {
            $let: {
              vars: { msg: { $arrayElemAt: ["$lastMessageData", 0] } },
              in: {
                $cond: [
                  { $ifNull: ["$$msg", false] },
                  { $ifNull: ["$$msg.userMessage", "$$msg.aiReply"] },
                  null,
                ],
              },
            },
          },

          lastMessageTime: {
            $let: {
              vars: { msg: { $arrayElemAt: ["$lastMessageData", 0] } },
              in: "$$msg.timestamp",
            },
          },
        },
      },

      // Cleanup unnecessary arrays
      {
        $project: {
          chatCountData: 0,
          todayChatCountData: 0,
          lastMessageData: 0,
          tokenUsageData: 0,
          todayTokenUsageData: 0,
          password: 0,
        },
      },

      // Sorting
      {
        $sort: {
          [sortField]: sortOrder === "asc" ? 1 : -1,
        },
      },

      // Pagination
      { $skip: skip },
      { $limit: limitNum },
    ];

    // Execute aggregation and count
    const userResults = await User.aggregate(pipeline);
    const total = await User.countDocuments(matchStage);

    // Return result with pagination info (same response structure as original)
    res.status(200).json({
      status: true,
      data: userResults,
      pagination: {
        total,
        page: parseInt(page),
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Error in getAllUsers:", error);
    res.status(500).json({
      status: false,
      error: "Server Error",
    });
  }
};

// Get single user
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      "-emailVerificationToken -emailVerificationExpires -password"
    );

    if (!user) {
      return res.status(404).json({
        status: false,
        error: "User not found",
      });
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [result] = await TokenUsage.aggregate([
      {
        $match: { userId: user?._id },
      },
      {
        $facet: {
          today: [
            {
              $match: {
                createdAt: { $gte: startOfToday, $lte: endOfToday },
              },
            },
            {
              $group: {
                _id: null,
                totalTokensToday: { $sum: "$totalTokens" },
              },
            },
          ],
          allTime: [
            {
              $group: {
                _id: null,
                totalTokensAllTime: { $sum: "$totalTokens" },
              },
            },
          ],
        },
      },
      {
        $project: {
          totalTokensToday: { $arrayElemAt: ["$today.totalTokensToday", 0] },
          totalTokensAllTime: {
            $arrayElemAt: ["$allTime.totalTokensAllTime", 0],
          },
        },
      },
    ]);

    const subscription = await UserSubscription.findOne({
      userId: user?._id,
      isActive: true,
      endDate: { $gt: new Date() },
    }).populate("planId");

    const totalTokenUsage = result?.totalTokensToday || 0;
    const todayTokenUsage = result?.totalTokensAllTime || 0;

    res.status(200).json({
      status: true,
      data: user,
      subscription,
      tokens: { totalTokenUsage, todayTokenUsage },
    });
  } catch (error) {
    console.log("error", error);
    if (error.name === "CastError") {
      return res.status(400).json({
        status: false,
        error: `Invalid ${error.path}: ${error.value}`,
      });
    }
    res.status(500).json({
      status: false,
      error: "Server Error",
    });
  }
};
// controllers/userController.js

// ✅ Create User
exports.addUser = async (req, res) => {
  try {
    const {
      planId,
      phoneNumber,
      name,
      email,
      age,
      gender,
      birthday,
      height_cm,
      weight_kg,
      language,
      dietaryPreferences,
      healthGoals,
      dailyCalorieGoal,
      mealPreferences,
      allergies,
      reminderPreferences,
      timezone,
      workoutLocation,
      dietsTried,
      engagementFrequency,
      mainGoal,
      weightLossGoal,
      weightLossTimeframe,
      mealsPerDay,
      status,
      preferences,
      activityLevel,
      weeklyWorkoutFrequency,
      restaurantMealsPerWeek,
      cookingFor,
      healthConditions,
    } = req.body;

    // Required fields
    if (!name || !email) {
      return res
        .status(400)
        .json({ status: false, error: "Name and email are required" });
    }

    if (!emailRegex.test(email)) {
      return res
        .status(400)
        .json({ status: false, error: "Invalid email format" });
    }

    // if (!passwordRegex.test(password)) {
    //   return res.status(400).json({
    //     status: false,
    //     error: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    //   });
    // }

    if (gender && !["male", "female", "other"].includes(gender)) {
      return res
        .status(400)
        .json({ status: false, error: "Invalid gender value" });
    }

    if (
      dietaryPreferences &&
      (!Array.isArray(dietaryPreferences) ||
        !dietaryPreferences.every((pref) =>
          validDietaryPreferences.includes(pref)
        ))
    ) {
      return res
        .status(400)
        .json({ status: false, error: "Invalid dietary preferences" });
    }

    if (
      healthGoals &&
      (!Array.isArray(healthGoals) ||
        !healthGoals.every((goal) => validHealthGoals.includes(goal)))
    ) {
      return res
        .status(400)
        .json({ status: false, error: "Invalid health goals" });
    }

    if (status && !["active", "inactive", "blocked"].includes(status)) {
      return res
        .status(400)
        .json({ status: false, error: "Invalid status value" });
    }

    // Unique email check
    if (await User.findOne({ email })) {
      return res
        .status(400)
        .json({ status: false, error: "Email already exists" });
    }

    const user = new User({
      phoneNumber,
      name,
      email,
      age,
      gender,
      birthday,
      height_cm,
      weight_kg,
      language,
      dietaryPreferences,
      healthGoals,
      dailyCalorieGoal,
      mealPreferences,
      allergies,
      activityLevel,
      workoutLocation,
      dietsTried,
      weeklyWorkoutFrequency,
      restaurantMealsPerWeek,
      cookingFor,
      healthConditions,
      mainGoal,
      weightLossGoal,
      weightLossTimeframe,
      mealsPerDay,
      reminderPreferences,
      timezone,
      engagementFrequency,
      status: status || "active",
      preferences,
      lastActivity: new Date(),
    });

    await user.save();

    const userObj = user.toObject();
    delete userObj.emailVerificationToken;
    delete userObj.emailVerificationExpires;

    res.status(201).json({ status: true, data: userObj });

    if (planId) {
      const subscription = await craeteSubscription(user._id, planId);
      if (!subscription) return;
      await UserSubscription.updateMany(
        { userId: user._id, _id: { $ne: subscription._id }, isActive: true },
        { $set: { isActive: false } }
      );
    }
  } catch (error) {
    console.error("Add User Error:", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({
        status: false,
        error: Object.values(error.errors).map((v) => v.message),
      });
    }
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ status: false, error: "Email or phone number already exists" });
    }
    res.status(500).json({ status: false, error: "Server Error" });
  }
};

// ✅ Update User
exports.updateUser = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "email",
      "age",
      "gender",
      "birthday",
      "height_cm",
      "weight_kg",
      "language",
      "dietaryPreferences",
      "healthGoals",
      "dailyCalorieGoal",
      "mealPreferences",
      "allergies",
      "reminderPreferences",
      "timezone",
      "engagementFrequency",
      "status",
      "mainGoal",
      "weightLossGoal",
      "weightLossTimeframe",
      "mealsPerDay",
      "dietsTried",
      "preferences",
      "workoutLocation",
      "ai_response_enabled",
      "password",
      "activityLevel",
      "weeklyWorkoutFrequency",
      "restaurantMealsPerWeek",
      "cookingFor",
      "healthConditions",
    ];

    const updateData = {};
    for (const key of Object.keys(req.body)) {
      if (allowedFields.includes(key)) {
        updateData[key] = req.body[key];
      }
    }

    // Validations
    if (updateData.email && !emailRegex.test(updateData.email)) {
      return res
        .status(400)
        .json({ status: false, error: "Invalid email format" });
    }

    if (updateData.password && !passwordRegex.test(updateData.password)) {
      return res.status(400).json({
        status: false,
        error:
          "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
      });
    }

    if (
      updateData.gender &&
      !["male", "female", "other"].includes(updateData.gender)
    ) {
      return res
        .status(400)
        .json({ status: false, error: "Invalid gender value" });
    }

    if (updateData.dietaryPreferences) {
      if (
        !Array.isArray(updateData.dietaryPreferences) ||
        !updateData.dietaryPreferences.every((pref) =>
          validDietaryPreferences.includes(pref)
        )
      ) {
        return res
          .status(400)
          .json({ status: false, error: "Invalid dietary preferences" });
      }
    }

    if (updateData.healthGoals) {
      if (
        !Array.isArray(updateData.healthGoals) ||
        !updateData.healthGoals.every((goal) => validHealthGoals.includes(goal))
      ) {
        return res
          .status(400)
          .json({ status: false, error: "Invalid health goals" });
      }
    }

    if (
      updateData.status &&
      !["active", "inactive", "blocked"].includes(updateData.status)
    ) {
      return res
        .status(400)
        .json({ status: false, error: "Invalid status value" });
    }

    // Merge arrays if updating dietaryPreferences or healthGoals
    const userDoc = await User.findById(req.params.id);
    if (!userDoc) {
      return res.status(404).json({ status: false, error: "User not found" });
    }

    if (updateData.dietaryPreferences) {
      updateData.dietaryPreferences = Array.from(
        new Set([
          ...(userDoc.dietaryPreferences || []),
          ...updateData.dietaryPreferences,
        ])
      );
    }
    if (updateData.healthGoals) {
      updateData.healthGoals = Array.from(
        new Set([...(userDoc.healthGoals || []), ...updateData.healthGoals])
      );
    }

    Object.assign(userDoc, updateData);
    await userDoc.save();

    const updatedUser = userDoc.toObject();
    delete updatedUser.password;
    delete updatedUser.emailVerificationToken;
    delete updatedUser.emailVerificationExpires;

    res.status(200).json({ status: true, data: updatedUser });
  } catch (error) {
    console.error("Update User Error:", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({
        status: false,
        error: Object.values(error.errors).map((v) => v.message),
      });
    }
    if (error.name === "CastError") {
      return res.status(400).json({
        status: false,
        error: `Invalid ${error.path}: ${error.value}`,
      });
    }
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ status: false, error: "Email or phone number already exists" });
    }
    res.status(500).json({ status: false, error: "Server Error" });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    console.log(req.params, ",olkimunjybhtvgrcfexds");
    const user = await User.findByIdAndDelete(req.params.id);
    console.log(user);

    if (!user) {
      return res.status(404).json({
        status: false,
        error: "User not found",
      });
    }

    return res.status(200).json({
      status: true,
      message: "User successfully deleted",
    });
  } catch (error) {
    console.error("Error deleting user:", error); // Optional debug log

    if (error.name === "CastError") {
      return res.status(400).json({
        status: false,
        error: "Invalid user ID",
      });
    }

    return res.status(500).json({
      status: false,
      error: "Server Error",
    });
  }
};

// Total Users Count API
exports.getTotalUsersCount = async (req, res) => {
  try {
    const count = await User.countDocuments({});
    res.status(200).json({
      status: true,
      total: count,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      error: "Server Error",
    });
  }
};

exports.getUserChats = async (req, res) => {
  try {
    const { page = 1, limit = 10, date } = req.query;

    const query = {};

    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({
        status: false,
        error: "User not found",
      });
    }
    if (user) {
      query.userId = user?._id;
    }

    // If 'date' provided, get start and end of that day
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      query.timestamp = {
        $gte: startOfDay,
        $lte: endOfDay,
      };
    }

    const skip = (page - 1) * limit;

    const [chats, total] = await Promise.all([
      Chat.find(query)
        .populate("userId", "name phoneNumber")
        .populate("replied", "userMessage aiReply")
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Chat.countDocuments(query),
    ]);

    res.status(200).json({
      status: true,
      data: chats,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: false,
      error: "Server Error",
    });
  }
};

exports.getChatTokens = async (req, res) => {
  let {
    page = 1,
    limit = 20,
    search = "",
    sortField = "createdAt",
    sortOrder = "desc",
  } = req.query;

  try {
    const skip = (page - 1) * limit;
    const limitNum = parseInt(limit);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const result = await TokenUsage.aggregate([
      // Group by userId to calculate total usage and cost
      {
        $group: {
          _id: "$userId",
          totalPromptTokens: { $sum: "$promptTokens" },
          totalCompletionTokens: { $sum: "$completionTokens" },
          totalTokens: { $sum: "$totalTokens" },
          totalCost: { $sum: "$cost" },
        },
      },
      // Get today's token usage and cost
      {
        $lookup: {
          from: "tokenusages",
          let: { userId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$userId", "$$userId"] },
                createdAt: { $gte: startOfToday, $lte: endOfToday },
              },
            },
            {
              $group: {
                _id: null,
                todayTotalTokens: { $sum: "$totalTokens" },
                todayTotalCost: { $sum: "$cost" },
              },
            },
          ],
          as: "todayUsage",
        },
      },
      {
        $unwind: {
          path: "$todayUsage",
          preserveNullAndEmptyArrays: true,
        },
      },
      // Lookup user details
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $unwind: "$user",
      },

      // 🔍 Add search filter
      {
        $match: {
          $or: [
            { "user.name": { $regex: search, $options: "i" } },
            { "user.email": { $regex: search, $options: "i" } },
            { "user.phoneNumber": { $regex: search, $options: "i" } },
          ],
        },
      },
      // Final result projection
      {
        $project: {
          _id: 0,
          userId: "$user._id",
          name: "$user.name",
          email: "$user.email",
          phoneNumber: "$user.phoneNumber",
          totalPromptTokens: 1,
          totalCompletionTokens: 1,
          totalTokens: 1,
          totalCost: 1,
          todayTotalTokens: { $ifNull: ["$todayUsage.todayTotalTokens", 0] },
          todayTotalCost: { $ifNull: ["$todayUsage.todayTotalCost", 0] },
        },
      },
      // Sorting
      {
        $sort: {
          [sortField]: sortOrder === "asc" ? 1 : -1,
        },
      },

      // Pagination
      { $skip: skip },
      { $limit: limitNum },
    ]);

    // Step 1: Get total count after applying search
    const countAggregation = await TokenUsage.aggregate([
      {
        $group: {
          _id: "$userId",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $match: {
          $or: [
            { "user.name": { $regex: search, $options: "i" } },
            { "user.email": { $regex: search, $options: "i" } },
            { "user.phoneNumber": { $regex: search, $options: "i" } },
          ],
        },
      },
      { $count: "total" },
    ]);

    const total = countAggregation[0]?.total || 0;

    res.status(200).json({
      status: true,
      data: result,
      pagination: {
        total,
        page: parseInt(page),
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: false,
      error: "Server Error",
    });
  }
};
