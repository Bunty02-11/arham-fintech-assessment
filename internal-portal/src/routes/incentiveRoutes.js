const express = require("express");
const { getIncentives } = require("../controller/incentiveController");

const router = express.Router();

router.get("/", getIncentives);

module.exports = router;
