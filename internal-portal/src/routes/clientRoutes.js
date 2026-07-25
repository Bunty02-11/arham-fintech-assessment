const express = require("express");
const { getClients } = require("../controller/clientController");

const router = express.Router();

router.get("/", getClients);

module.exports = router;
