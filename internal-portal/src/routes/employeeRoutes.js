const express = require("express");
const { getEmployees } = require("../controller/employeeController");
const syncMiddleware = require("../middleware/syncMiddleware");
const router = express.Router();

router.get("/", syncMiddleware, getEmployees);

module.exports = router;
