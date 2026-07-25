const Client = require("../models/Client");
const ExportJob = require("../models/ExportJobs");

const sleep = require("../utils/sleep");
const shouldFail = require("../utils/failure");

const runClientExportJob = async (jobId) => {

    try {

        await ExportJob.updateOne(
            { jobId },
            {
                status: "processing",
                progress: 10
            }
        );
        const delay = Number(process.env.EXPORT_DELAY_MS);
        await sleep(delay);

        await ExportJob.updateOne(
            { jobId },
            {
                progress: 25
            }
        );

        await sleep(delay);

        await ExportJob.updateOne(
            { jobId },
            {
                progress: 40
            }
        );

        await sleep(delay);

        if (shouldFail()) {

            await ExportJob.updateOne(
                { jobId },
                {
                    status: "failed",
                    progress: 40,
                    error: "Connection lost while fetching clients"
                }
            );

            return;
        }

        await ExportJob.updateOne(
            { jobId },
            {
                progress: 70
            }
        );

        await sleep(delay);

        const clients = await Client.find();

        await ExportJob.updateOne(
            { jobId },
            {
                status: "completed",
                progress: 100,
                result: clients
            }
        );

    } catch (err) {

        await ExportJob.updateOne(
            { jobId },
            {
                status: "failed",
                error: err.message
            }
        );

    }

};

module.exports = runClientExportJob;