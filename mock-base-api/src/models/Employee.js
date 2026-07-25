const mongoose = require("mongoose");

const EmployeeSchema = new mongoose.Schema({
    employeeId: {
        type: Number,
        unique: true
    },
    name: String,
    email: String,
    designation: String
});

module.exports = mongoose.model("Employee", EmployeeSchema);