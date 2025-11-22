const SubscriptionPlan = require("../../models/Plan");

const createSubscriptionPlan = async (req, res) => {
  try {
    const {
      name,
      price,
      currency,
      durationDays,
      dailyMessageLimit,
      dailyImageLimit,
      dailyVideoLimit,
      dailyPdfLimit,
      dailyTokenLimit,
      description,
      isDefault = false
    } = req.body;

    // ✅ Basic validation
    if (!name || !durationDays || dailyMessageLimit == null) {
      return res.status(400).json({
        status: false,
        message: "Required fields are missing",
        data: null
      });
    }

    // 🔍 Check for existing plan with same name
    const existingPlan = await SubscriptionPlan.findOne({ name });
    if (existingPlan) {
      return res.status(400).json({
        status: false,
        message: "A plan with this name already exists",
        data: null
      });
    }

    // ⚠️ Ensure only one default plan is allowed
    if (isDefault) {
      await SubscriptionPlan.updateMany({ isDefault: true }, { isDefault: false });
    }

    // 💾 Create new plan
    const newPlan = await SubscriptionPlan.create({
      name,
      price: price || 0,
      currency: currency || 'INR',
      durationDays,
      dailyMessageLimit,
      dailyImageLimit: dailyImageLimit || 0,
      dailyVideoLimit: dailyVideoLimit || 0,
      dailyPdfLimit: dailyPdfLimit || 0,
      dailyTokenLimit: dailyTokenLimit || 0,
      description,
      isDefault: isDefault || false
    });

    return res.status(201).json({
      status: true,
      message: "Subscription plan created successfully",
      data: newPlan
    });

  } catch (error) {
    console.error("Error creating subscription plan:", error);
    return res.status(500).json({
      status: false,
      message: "Server error while creating subscription plan",
    });
  }
};


const getAllSubscriptionPlans = async (req, res) => {
  try {
    const plans = await SubscriptionPlan.find().sort({ createdAt: -1 });

    return res.status(200).json({
      status: true,
      message: "All subscription plans fetched successfully",
      data: plans
    });

  } catch (error) {
    console.error("Error fetching plans:", error);
    return res.status(500).json({
      status: false,
      message: "Server error while fetching plans",
      data: null
    });
  }
};

const getSubscriptionPlanById = async (req, res) => {
  try {
    const { planId } = req.params;

    const plan = await SubscriptionPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({
        status: false,
        message: "Subscription plan not found",
        data: null
      });
    }

    return res.status(200).json({
      status: true,
      message: "Subscription plan fetched successfully",
      data: plan
    });

  } catch (error) {
    console.error("Error fetching plan by ID:", error);
    return res.status(500).json({
      status: false,
      message: "Server error while fetching plan",
      data: null
    });
  }
};



const updateSubscriptionPlanById = async (req, res) => {
  try {
    const { planId } = req.params;
    const updateData = req.body;

    // Prevent duplicate plan names
    if (updateData.name) {
      const existingPlan = await SubscriptionPlan.findOne({
        name: updateData.name,
        _id: { $ne: planId }
      });
      if (existingPlan) {
        return res.status(400).json({
          status: false,
          message: "Another plan with this name already exists",
          data: null
        });
      }
    }

    // If setting isDefault = true, unset it from others
    if (updateData.isDefault === true) {
      await SubscriptionPlan.updateMany({ isDefault: true }, { isDefault: false });
    }

    const updatedPlan = await SubscriptionPlan.findByIdAndUpdate(planId, updateData, {
      new: true
    });

    if (!updatedPlan) {
      return res.status(404).json({
        status: false,
        message: "Subscription plan not found",
        data: null
      });
    }

    return res.status(200).json({
      status: true,
      message: "Subscription plan updated successfully",
      data: updatedPlan
    });

  } catch (error) {
    console.error("Error updating plan:", error);
    return res.status(500).json({
      status: false,
      message: "Server error while updating plan",
      data: null
    });
  }
};

const deleteSubscriptionPlanById = async (req, res) => {
  try {
    const { planId } = req.params;

    const plan = await SubscriptionPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({
        status: false,
        message: "Subscription plan not found",
        data: null
      });
    }
    await SubscriptionPlan.findByIdAndDelete(planId);
    return res.status(200).json({
      status: true,
      message: "Subscription plan deleted successfully",
      data: null
    });

  } catch (error) {
    console.error("Error deleting plan by ID:", error);
    return res.status(500).json({
      status: false,
      message: "Server error while deleting plan",
    });
  }
};


module.exports = {
  createSubscriptionPlan,
  getAllSubscriptionPlans,
  getSubscriptionPlanById,
  updateSubscriptionPlanById,
  deleteSubscriptionPlanById
};
