const express = require("express");

const router = express.Router();

const {
    createClientExport,
    getClientExportStatus
} = require("../controller/clientController");

router.post("/export", createClientExport);

router.get("/export/:jobId", getClientExportStatus);

module.exports = router;