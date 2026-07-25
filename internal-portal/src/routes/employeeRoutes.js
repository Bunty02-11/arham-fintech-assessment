const express = require("express");
const { getEmployees } = require("../controller/employeeController");

const router = express.Router();

router.get("/", getEmployees);

module.exports = router;
