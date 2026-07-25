const express = require("express");
const { getDashboardStats, getDashboardAnalytics } = require("../controller/dashboardController");

const router = express.Router();

router.get("/", getDashboardStats);
router.get("/analytics", getDashboardAnalytics);

module.exports = router;
