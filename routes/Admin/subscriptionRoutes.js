const express = require("express");
const router = express.Router();

const { authenticateAdmin } = require("../../controllers/Admin/adminController");
const { updateUserSubscription } = require("../../controllers/Admin/subscriptionController");

router.patch("/", authenticateAdmin, updateUserSubscription)

module.exports = router