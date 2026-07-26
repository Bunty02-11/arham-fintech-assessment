const express = require("express");
const { getDashboardStats, getDashboardAnalytics } = require("../controller/dashboardController");
const syncMiddleware = require("../middleware/syncMiddleware");
const router = express.Router();

router.get("/", syncMiddleware, getDashboardStats);
router.get("/analytics", syncMiddleware, getDashboardAnalytics);

module.exports = router;
