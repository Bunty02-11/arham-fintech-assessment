const express = require("express");

const router = express.Router();

const { createTradeExport, getTradeExportStatus } = require("../controller/tradeController");

router.post("/export", createTradeExport);

router.get("/export/:jobId", getTradeExportStatus);

module.exports = router;