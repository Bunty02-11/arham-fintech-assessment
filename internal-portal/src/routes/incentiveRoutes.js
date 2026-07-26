const express = require("express");
const { getIncentives } = require("../controller/incentiveController");
const syncMiddleware = require("../middleware/syncMiddleware");

const router = express.Router();

router.get("/", syncMiddleware, getIncentives);

module.exports = router;
