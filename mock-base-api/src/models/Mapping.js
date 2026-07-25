const mongoose = require("mongoose");

const MappingSchema = new mongoose.Schema({
    employeeId: Number,
    clientId: Number
});

module.exports = mongoose.model("Mapping", MappingSchema);