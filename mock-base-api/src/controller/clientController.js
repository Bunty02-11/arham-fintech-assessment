const exportService = require("../services/exportService");

const runClientExportJob = require("../jobs/clientExportJob");

const createClientExport = async (req, res) => {

    try {

        const job = await exportService.createExportJob("clients");

        // Start background process
        runClientExportJob(job.jobId);

        return res.status(202).json({
            success: true,
            message: "Client export started",
            jobId: job.jobId
        });

    } catch (err) {

        return res.status(500).json({
            success: false,
            message: err.message
        });

    }

};

const getClientExportStatus = async (req, res) => {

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
    createClientExport,
    getClientExportStatus
};