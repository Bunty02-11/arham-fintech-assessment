const express = require("express");
const { getTrades } = require("../controller/tradeController");
const syncMiddleware = require("../middleware/syncMiddleware");
const router = express.Router();

router.get("/", syncMiddleware, getTrades);

module.exports = router;
