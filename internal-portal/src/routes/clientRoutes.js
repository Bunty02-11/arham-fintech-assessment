const express = require("express");
const { getClients } = require("../controller/clientController");
const syncMiddleware = require("../middleware/syncMiddleware");

const router = express.Router();

router.get("/", syncMiddleware, getClients);

module.exports = router;
