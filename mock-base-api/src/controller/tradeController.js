const exportService = require("../services/exportService");

const runTradeExportJob = require("../jobs/tradeExportJob");

const createTradeExport = async (req, res) => {
    try {
        const job = await exportService.createExportJob("trades");

        runTradeExportJob(job.jobId);
        return res.status(202).json({
            success: true,
            message: "Trade Export Started",
            jobId: job.jobId
        })
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: err.message
        })
    }
}

const getTradeExportStatus = async (req, res) => {

    try {

        const { jobId } = req.params;

        const job = await exportService.getExportJob(jobId);

        if (!job) {

            return res.status(404).json({
                success: false,
                message: "Job not found"
            });

        }

        return res.json(job);

    } catch (err) {

        return res.status(500).json({
            success: false,
            message: err.message
        });

    }

};

module.exports = {
    createTradeExport,
    getTradeExportStatus
}