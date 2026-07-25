const ExportJob = require("../models/ExportJobs");
const generateJobId = require("../utils/jobId");

const createExportJob = async (type) => {
    const job = await ExportJob.create({
        jobId: generateJobId(),
        type,
        status: "pending",
        progress: 0
    });

    return job;
};

const getExportJob = async (jobId) => {
    return await ExportJob.findOne({ jobId });
};

module.exports = {
    createExportJob,
    getExportJob
};