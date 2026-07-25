const express = require("express");

const router = express.Router();

const { getMappings } = require("../controller/mappingController");

router.get("/", getMappings);

module.exports = router;