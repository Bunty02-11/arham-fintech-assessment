const express = require("express");
const { getMappedClients } = require("../controller/mappingController");

const router = express.Router();

router.get("/:employeeId", getMappedClients);

module.exports = router;
