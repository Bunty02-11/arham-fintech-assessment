const express = require("express");
const cors = require("cors");
const clientRoutes = require("./routes/clientsRoutes")
const employeeRoutes = require("./routes/employeeRoutes")
const tradeRoutes = require("./routes/tradeRoutes")
const mappingRoutes = require("./routes/mappingRoutes")

const app = express();

app.use(cors());

app.use("/api/clients", clientRoutes);
app.use("/api/employees", employeeRoutes)
app.use("/api/trades", tradeRoutes)
app.use("/api/mappings", mappingRoutes)

app.use(express.json());

module.exports = app;