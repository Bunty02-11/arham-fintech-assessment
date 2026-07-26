const mongoose = require("mongoose");

const MappingSchema = new mongoose.Schema({
    employeeId: {
        type: Number,
        required: true,
    },
    clientId: {
        type: Number,
        required: true,
    },
});

// Composite unique index
MappingSchema.index(
    {
        employeeId: 1,
        clientId: 1,
    },
    {
        unique: true,
    }
);

module.exports = mongoose.model("Mapping", MappingSchema);