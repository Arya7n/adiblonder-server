const UserSubscription = require("../models/UserSubscription");

exports.checkSubscriptionStatus = async (req, res, next) => {
  try {
    const userId = req.user?._id
    if (!userId) {
      return res.status(400).json({
        status: false,
        message: "User ID is required to check subscription"
      });
    }

    const userSub = await UserSubscription.findOne({ userId });

    // No subscription found
    if (!userSub) {
      return res.status(403).json({
        status: false,
        message: "No subscription found for this user"
      });
    }
    const now = new Date();

    if (userSub.endDate < now) {
      // Subscription expired — deactivate it
      userSub.isActive = false;
      await userSub.save();

      return res.status(403).json({
        status: false,
        message: "Your subscription has expired. Please renew or upgrade."
      });
    }

    // Subscription is valid — continue
    req.subscription = userSub; // attach to request if needed later
    next();

  } catch (error) {
    console.error("Subscription check error:", error);
    return res.status(500).json({
      status: false,
      message: "Error while checking subscription status"
    });
  }
};

