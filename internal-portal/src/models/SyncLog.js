const mongoose = require("mongoose");

const SyncLogSchema = new mongoose.Schema({
    source: {
        type: String,
        enum: ["BSE", "Internal"],
        default: "BSE"
    },
    type: {
        type: String,
        default: "full"
    },
    status: {
        type: String,
        enum: ["success", "failed"],
        required: true
    },
    durationMs: {
        type: Number,
        default: 0
    },
    records: {
        type: Number,
        default: 0
    },
    retries: {
        type: Number,
        default: 0
    },
    error: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("SyncLog", SyncLogSchema);
