const SyncMetadata = require("../models/SyncMetaData");
const { syncData } = require("./syncService");

const CACHE_TIME = process.env.CACHE_TIME

const ensureDataFresh = async () => {
    try {
        // Create metadata document if it doesn't exist
        let metadata = await SyncMetadata.findOne({ key: "GLOBAL_SYNC" });

        if (!metadata) {
            metadata = await SyncMetadata.create({
                key: "GLOBAL_SYNC",
            });
        }

        // If cache is still valid, don't sync
        if (
            metadata.lastSync &&
            Date.now() - metadata.lastSync.getTime() < CACHE_TIME
        ) {
            console.log("Cache is fresh.");
            return;
        }

        // Acquire lock atomically
        const lock = await SyncMetadata.findOneAndUpdate(
            {
                key: "GLOBAL_SYNC",
                syncRunning: false,
            },
            {
                $set: {
                    syncRunning: true,
                    lastSyncStatus: "RUNNING",
                },
            },
            {
                returnDocument: "after",
            }
        );

        if (!lock) {
            console.log("Synchronization already running...");
            return;
        }

        console.log("Cache expired. Starting synchronization...");

        const success = await syncData();

        if (success) {
            await SyncMetadata.updateOne(
                { key: "GLOBAL_SYNC" },
                {
                    $set: {
                        syncRunning: false,
                        lastSync: new Date(),
                        lastSyncStatus: "SUCCESS",
                        lastError: null,
                    },
                }
            );
        } else {
            await SyncMetadata.updateOne(
                { key: "GLOBAL_SYNC" },
                {
                    $set: {
                        syncRunning: false,
                        lastSyncStatus: "FAILED",
                        lastError: "Synchronization failed",
                    },
                }
            );
        }
    } catch (err) {
        console.error("Synchronization Error:", err.message);

        await SyncMetadata.updateOne(
            { key: "GLOBAL_SYNC" },
            {
                $set: {
                    syncRunning: false,
                    lastSyncStatus: "FAILED",
                    lastError: err.message,
                },
            }
        );

        throw err;
    }
};

module.exports = {
    ensureDataFresh,
};