const mongoose = require("mongoose");

const syncMetadataSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "GLOBAL_SYNC",
    },

    lastSync: {
      type: Date,
      default: null,
    },

    syncRunning: {
      type: Boolean,
      default: false,
    },

    lastSyncStatus: {
      type: String,
      enum: ["SUCCESS", "FAILED", "RUNNING", "NEVER"],
      default: "NEVER",
    },

    lastError: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("SyncMetaData", syncMetadataSchema);