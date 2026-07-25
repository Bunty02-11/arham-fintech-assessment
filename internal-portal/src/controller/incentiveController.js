const Employee = require("../models/Employee");
const Mapping = require("../models/Mapping");
const Trade = require("../models/Trade");

const INCENTIVE_RATE = 0.05;

const getIncentives = async (req, res) => {
    try {
        const search = String(req.query.search || "").trim().toLowerCase();
        const sort = String(req.query.sort || "asc").toLowerCase() === "desc" ? "desc" : "asc";

        const [employees, mappings, trades] = await Promise.all([
            Employee.find().select("employeeId name -_id").sort({ employeeId: 1 }).lean(),
            Mapping.find().select("employeeId clientId -_id").lean(),
            Trade.find().select("clientId brokerage -_id").lean()
        ]);

        const clientsByEmployee = new Map();
        for (const mapping of mappings) {
            if (!clientsByEmployee.has(mapping.employeeId)) {
                clientsByEmployee.set(mapping.employeeId, new Set());
            }
            clientsByEmployee.get(mapping.employeeId).add(mapping.clientId);
        }

        const tradeSummaryByClient = new Map();
        for (const trade of trades) {
            const summary = tradeSummaryByClient.get(trade.clientId) || {
                totalTrades: 0,
                brokerage: 0
            };
            summary.totalTrades += 1;
            summary.brokerage += Number(trade.brokerage) || 0;
            tradeSummaryByClient.set(trade.clientId, summary);
        }

        let incentives = employees.map((employee) => {
            const clientIds = clientsByEmployee.get(employee.employeeId) || new Set();
            let totalTrades = 0;
            let brokerage = 0;

            for (const clientId of clientIds) {
                const summary = tradeSummaryByClient.get(clientId);
                if (summary) {
                    totalTrades += summary.totalTrades;
                    brokerage += summary.brokerage;
                }
            }

            return {
                employeeId: employee.employeeId,
                employeeName: employee.name,
                totalClients: clientIds.size,
                totalTrades,
                brokerage,
                incentive: brokerage * INCENTIVE_RATE
            };
        });

        if (search) {
            incentives = incentives.filter((item) =>
                String(item.employeeId).includes(search) ||
                String(item.employeeName || "").toLowerCase().includes(search)
            );
        }

        incentives.sort((a, b) => {
            const left = String(a.employeeName || "").toLowerCase();
            const right = String(b.employeeName || "").toLowerCase();
            if (left < right) return sort === "asc" ? -1 : 1;
            if (left > right) return sort === "asc" ? 1 : -1;
            return 0;
        });

        return res.status(200).json(incentives);
    } catch (error) {
        return res.status(500).json({
            message: "Unable to calculate incentives",
            error: error.message
        });
    }
};

module.exports = { getIncentives };
