const express = require("express");
const { authenticateAdmin } = require("../../controllers/Admin/adminController");
const { createSubscriptionPlan, getAllSubscriptionPlans, getSubscriptionPlanById, updateSubscriptionPlanById, deleteSubscriptionPlanById } = require("../../controllers/Admin/planController");
const router = express.Router()


router.post("/", authenticateAdmin, createSubscriptionPlan);
router.get("/", getAllSubscriptionPlans);
router.get("/:planId", getSubscriptionPlanById);
router.patch("/:planId", authenticateAdmin, updateSubscriptionPlanById);
router.delete("/:planId", authenticateAdmin, deleteSubscriptionPlanById);


module.exports = router;