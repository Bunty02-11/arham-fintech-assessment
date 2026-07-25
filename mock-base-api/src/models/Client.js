const mongoose = require("mongoose");

const ClientSchema = new mongoose.Schema({
    clientId: {
        type: Number,
        unique: true
    },
    name: String,
    email: String,
    phone: String,
    pan: String,
    city: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Client", ClientSchema);