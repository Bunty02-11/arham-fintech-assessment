const bseService = require("../services/bseServices");

const Client = require("../models/Client");
const Trade = require("../models/Trade");
const Employee = require("../models/Employee");
const Mapping = require("../models/Mapping");
const SyncLog = require("../models/SyncLog");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const waitForExport = async (getStatus, jobId) => {
    let retries = 0;

    while (true) {
        const job = await getStatus(jobId);

        console.log(
            `Job ${jobId} | Status: ${job.status} | Progress: ${job.progress}%`
        );

        if (job.status === "completed") {
            return { result: job.result, retries };
        }

        if (job.status === "failed") {
            throw Object.assign(new Error(job.error || "Export Failed"), { retries });
        }

        retries += 1;
        await sleep(2000);
    }
};

const writeSyncLog = async (payload) => {
    try {
        await SyncLog.create(payload);
    } catch (error) {
        console.error("Unable to write sync log:", error.message);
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

        const employees = await bseService.getEmployees();
        console.log(`Fetched ${employees.length} employees`);
        await Employee.deleteMany({});
        await Employee.insertMany(employees);
        records += employees.length;
        console.log("Employees synchronized successfully.");

        const mappings = await bseService.getMappings();
        console.log(`Fetched ${mappings.length} mappings`);
        await Mapping.deleteMany({});
        await Mapping.insertMany(mappings);
        records += mappings.length;
        console.log("Mappings synchronized successfully.");

        console.log("Starting Client Export...");
        const clientJob = await bseService.startClientExport();
        console.log(`Client Export Job: ${clientJob.jobId}`);
        const clientExport = await waitForExport(
            bseService.getClientExportStatus,
            clientJob.jobId
        );
        retries += clientExport.retries;
        await Client.deleteMany({});
        await Client.insertMany(clientExport.result);
        records += clientExport.result.length;
        console.log(`${clientExport.result.length} clients synchronized.`);

        console.log("Starting Trade Export...");
        const tradeJob = await bseService.startTradeExport();
        console.log(`Trade Export Job: ${tradeJob.jobId}`);
        const tradeExport = await waitForExport(
            bseService.getTradeExportStatus,
            tradeJob.jobId
        );
        retries += tradeExport.retries;
        await Trade.deleteMany({});
        await Trade.insertMany(tradeExport.result);
        records += tradeExport.result.length;
        console.log(`${tradeExport.result.length} trades synchronized.`);

        await writeSyncLog({
            source: "BSE",
            type: "full",
            status: "success",
            durationMs: Date.now() - startedAt,
            records,
            retries
        });

        console.log("====================================");
        console.log("Synchronization Completed Successfully.");
        console.log("====================================\n");
    } catch (err) {
        await writeSyncLog({
            source: "BSE",
            type: "full",
            status: "failed",
            durationMs: Date.now() - startedAt,
            records,
            retries: retries + (err.retries || 0),
            error: err.message
        });
        console.error("Synchronization Failed:", err.message);
    }
};

module.exports = {
    syncData
};
