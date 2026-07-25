const cron = require("node-cron");
const { syncData } = require("../worker/syncWorker");

let isSyncRunning = false;

const startCron = () => {
    cron.schedule("*/1 * * * *", async () => {
        if (isSyncRunning) {
            console.log("Previous sync still running. Skipping...");
            return;
        }

        try {
            isSyncRunning = true;
            console.log("Running Scheduled Sync...");
            await syncData();
        } finally {
            isSyncRunning = false;
        }
    });
};

module.exports = startCron;