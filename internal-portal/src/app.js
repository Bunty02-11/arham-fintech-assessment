const express = require("express");
const cors = require("cors");
const clientRoutes = require("./routes/clientRoutes");
const tradeRoutes = require("./routes/tradeRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const mappingRoutes = require("./routes/mappingRoutes");
const incentiveRoutes = require("./routes/incentiveRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/clients", clientRoutes);
app.use("/api/trades", tradeRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/mappings", mappingRoutes);
app.use("/api/incentives", incentiveRoutes);
app.use("/api/dashboard", dashboardRoutes);

module.exports = app;
