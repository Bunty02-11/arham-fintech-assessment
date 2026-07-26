const bseService = require("./bseServices");

const Client = require("../models/Client");
const Trade = require("../models/Trade");
const Employee = require("../models/Employee");
const Mapping = require("../models/Mapping");
const SyncLog = require("../models/SyncLog");

const bulkUpsert = require("../util/bulkUpsert");
const retry = require("../util/retry");

const MAX_POLL_ATTEMPTS =
    Number(process.env.MAX_POLL_ATTEMPTS) || 30;

const POLL_INTERVAL =
    Number(process.env.POLL_INTERVAL) || 2000;

const sleep = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

const waitForExport = async (getStatus, jobId) => {
    let pollCount = 0;

    while (pollCount < MAX_POLL_ATTEMPTS) {
        const job = await getStatus(jobId);

        console.log(
            `Job ${jobId} | Status: ${job.status} | Progress: ${job.progress}%`
        );

        if (job.status === "completed") {
            return {
                result: job.result,
                retries: pollCount,
            };
        }

        if (job.status === "failed") {
            throw Object.assign(
                new Error(job.error || "Export Failed"),
                {
                    retries: pollCount,
                }
            );
        }

        pollCount++;

        await sleep(POLL_INTERVAL);
    }

    throw Object.assign(
        new Error(
            `Export timed out after ${MAX_POLL_ATTEMPTS} polling attempts`
        ),
        {
            retries: pollCount,
        }
    );
};

const writeSyncLog = async (payload) => {
    try {
        await SyncLog.create(payload);
    } catch (error) {
        console.error(
            "Unable to write sync log:",
            error.message
        );
    }
};

const syncData = async () => {
    const startedAt = Date.now();

    let records = 0;
    let retries = 0;

    try {
        console.log("\n====================================");
        console.log("Starting BSE Synchronization...");
        console.log("====================================");

        // Employees

        const employees = await retry(() =>
            bseService.getEmployees()
        );

        console.log(`Fetched ${employees.length} employees`);

        await bulkUpsert(
            Employee,
            employees,
            "employeeId"
        );

        records += employees.length;

        console.log("Employees synchronized successfully.");

        // Mappings

        const mappings = await retry(() =>
            bseService.getMappings()
        );

        console.log(`Fetched ${mappings.length} mappings`);

        await bulkUpsert(
            Mapping,
            mappings,
            ["employeeId", "clientId"]
        );

        records += mappings.length;

        console.log("Mappings synchronized successfully.");

        // Clients

        console.log("Starting Client Export...");

        const clientJob = await retry(() =>
            bseService.startClientExport()
        );

        console.log(
            `Client Export Job: ${clientJob.jobId}`
        );

        const clientExport = await retry(() =>
            waitForExport(
                bseService.getClientExportStatus,
                clientJob.jobId
            )
        );

        retries += clientExport.retries;

        await bulkUpsert(
            Client,
            clientExport.result,
            "clientId"
        );

        records += clientExport.result.length;

        console.log(
            `${clientExport.result.length} clients synchronized.`
        );

        // Trades

        console.log("Starting Trade Export...");

        const tradeJob = await retry(() =>
            bseService.startTradeExport()
        );

        console.log(
            `Trade Export Job: ${tradeJob.jobId}`
        );

        const tradeExport = await retry(() =>
            waitForExport(
                bseService.getTradeExportStatus,
                tradeJob.jobId
            )
        );

        retries += tradeExport.retries;

        await bulkUpsert(
            Trade,
            tradeExport.result,
            "tradeId"
        );

        records += tradeExport.result.length;

        console.log(
            `${tradeExport.result.length} trades synchronized.`
        );

        await writeSyncLog({
            source: "BSE",
            type: "full",
            status: "success",
            durationMs: Date.now() - startedAt,
            records,
            retries,
        });

        console.log("====================================");
        console.log("Synchronization Completed Successfully.");
        console.log("====================================\n");

        return true;
    } catch (err) {
        await writeSyncLog({
            source: "BSE",
            type: "full",
            status: "failed",
            durationMs: Date.now() - startedAt,
            records,
            retries: retries + (err.retries || 0),
            error: err.message,
        });

        console.error(
            "Synchronization Failed:",
            err.message
        );

        return false;
    }
};

module.exports = {
    syncData,
};