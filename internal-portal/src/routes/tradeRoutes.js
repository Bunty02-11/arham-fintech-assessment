const express = require("express");
const { getTrades } = require("../controller/tradeController");

const router = express.Router();

router.get("/", getTrades);

module.exports = router;
