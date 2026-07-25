const Employees = require("../controller/employeeController")
const express = require("express");
const router = express.Router();

router.get("/", Employees.getEmployees)

router.get("/:id", Employees.getEmployeesById)

module.exports = router;