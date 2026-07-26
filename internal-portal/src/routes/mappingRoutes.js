const express = require("express");
const { getMappedClients } = require("../controller/mappingController");
const syncMiddleware = require("../middleware/syncMiddleware");
const router = express.Router();

router.get("/:employeeId", syncMiddleware, getMappedClients);

module.exports = router;
