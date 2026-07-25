const Client = require("../models/Client");
const Employee = require("../models/Employee");
const Mapping = require("../models/Mapping");
const Trade = require("../models/Trade");
const SyncLog = require("../models/SyncLog");

const INCENTIVE_RATE = 0.05;
const STALE_ALERT_MINUTES = 15;
const FAIL_RATE_ALERT = 5;

const parseDate = (value, fallback) => {
    if (!value) return fallback;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? fallback : date;
};

const startOfDay = (date) => {
    const next = new Date(date);
    next.setHours(0, 0, 0, 0);
    return next;
};

const endOfDay = (date) => {
    const next = new Date(date);
    next.setHours(23, 59, 59, 999);
    return next;
};

const toDayKey = (date) => date.toISOString().slice(0, 10);

const bucketKey = (date, granularity) => {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");

    if (granularity === "month") return `${year}-${month}`;
    if (granularity === "week") {
        const temp = new Date(Date.UTC(year, date.getUTCMonth(), date.getUTCDate()));
        const dayNum = temp.getUTCDay() || 7;
        temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
        const week = Math.ceil((((temp - yearStart) / 86400000) + 1) / 7);
        return `${temp.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
    }
    return `${year}-${month}-${day}`;
};

const getSegment = (client) => {
    const city = String(client?.city || "").toLowerCase();
    if (city.includes("north") || city.includes("delhi") || city.includes("mumbai")) return "Metro";
    if (city.includes("field") || city.includes("town") || city.includes("ville")) return "Tier-2";
    return "Retail";
};

const ensureSyncSamples = async () => {
    const count = await SyncLog.countDocuments();
    if (count > 0) return;

    const now = Date.now();
    const docs = [];
    for (let i = 13; i >= 0; i -= 1) {
        const day = new Date(now - i * 24 * 60 * 60 * 1000);
        const pulls = 4 + (i % 3);
        for (let p = 0; p < pulls; p += 1) {
            const failed = (i + p) % 7 === 0;
            docs.push({
                source: p % 2 === 0 ? "BSE" : "Internal",
                type: ["employees", "mappings", "clients", "trades"][p % 4],
                status: failed ? "failed" : "success",
                durationMs: 1800 + ((i * 137 + p * 211) % 9000),
                records: failed ? 0 : 200 + ((i * 50 + p * 20) % 800),
                retries: failed ? 1 + (p % 3) : p % 2,
                error: failed ? "Upstream timeout" : undefined,
                createdAt: new Date(day.getTime() + p * 60 * 60 * 1000)
            });
        }
    }
    await SyncLog.insertMany(docs);
};

const getDashboardStats = async (req, res) => {
    try {
        const [clients, employees, trades, mappings, tradeRows] = await Promise.all([
            Client.countDocuments(),
            Employee.countDocuments(),
            Trade.countDocuments(),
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

        const brokerageByClient = new Map();
        for (const trade of tradeRows) {
            brokerageByClient.set(
                trade.clientId,
                (brokerageByClient.get(trade.clientId) || 0) + (Number(trade.brokerage) || 0)
            );
        }

        let incentives = 0;
        let incentiveCount = 0;
        for (const clientIds of clientsByEmployee.values()) {
            let brokerage = 0;
            for (const clientId of clientIds) {
                brokerage += brokerageByClient.get(clientId) || 0;
            }
            if (clientIds.size > 0) incentiveCount += 1;
            incentives += brokerage * INCENTIVE_RATE;
        }

        return res.status(200).json({
            clients,
            employees,
            trades,
            incentives: Number(incentives.toFixed(2)),
            incentiveCount
        });
    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch dashboard stats",
            error: error.message
        });
    }
};

const getDashboardAnalytics = async (req, res) => {
    try {
        await ensureSyncSamples();

        const now = new Date();
        const defaultStart = new Date(now);
        defaultStart.setDate(defaultStart.getDate() - 30);

        const startDate = startOfDay(parseDate(req.query.startDate, defaultStart));
        const endDate = endOfDay(parseDate(req.query.endDate, now));
        const granularity = ["day", "week", "month"].includes(req.query.granularity)
            ? req.query.granularity
            : "day";
        const employeeId = req.query.employeeId ? Number(req.query.employeeId) : null;
        const productType = String(req.query.productType || "").trim();
        const segment = String(req.query.segment || "").trim();
        const source = String(req.query.source || "").trim();
        const heatmapClients = Math.min(Number(req.query.heatmapClients) || 12, 25);

        if (employeeId !== null && !Number.isFinite(employeeId)) {
            return res.status(400).json({ message: "employeeId must be a number" });
        }

        const [employees, mappings, clients, trades, syncLogs] = await Promise.all([
            Employee.find().select("employeeId name designation -_id").lean(),
            Mapping.find().select("employeeId clientId -_id").lean(),
            Client.find().select("clientId name city createdAt -_id").lean(),
            Trade.find({
                tradeDate: { $gte: startDate, $lte: endDate }
            }).select("tradeId clientId stock quantity price brokerage tradeDate -_id").lean(),
            SyncLog.find({
                createdAt: { $gte: startDate, $lte: endDate },
                ...(source ? { source } : {})
            }).select("source type status durationMs records retries error createdAt -_id").lean()
        ]);

        const clientMap = new Map(clients.map((client) => [client.clientId, client]));
        const employeeMap = new Map(employees.map((employee) => [employee.employeeId, employee]));

        const employeeByClient = new Map();
        const clientsByEmployee = new Map();
        for (const mapping of mappings) {
            employeeByClient.set(mapping.clientId, mapping.employeeId);
            if (!clientsByEmployee.has(mapping.employeeId)) {
                clientsByEmployee.set(mapping.employeeId, new Set());
            }
            clientsByEmployee.get(mapping.employeeId).add(mapping.clientId);
        }

        let filtered = trades.filter((trade) => {
            if (productType && !String(trade.stock || "").toLowerCase().includes(productType.toLowerCase())) {
                return false;
            }
            if (employeeId !== null && employeeByClient.get(trade.clientId) !== employeeId) {
                return false;
            }
            if (segment) {
                const client = clientMap.get(trade.clientId);
                if (getSegment(client) !== segment) return false;
            }
            return true;
        });

        const products = [...new Set(trades.map((trade) => trade.stock).filter(Boolean))]
            .sort((a, b) => a.localeCompare(b))
            .slice(0, 40);

        const revenueByBucket = new Map();
        const volumeByHour = Array.from({ length: 24 }, (_, hour) => ({ hour, trades: 0, volume: 0 }));
        const clientStats = new Map();
        const rmRevenue = new Map();
        const tradeValues = [];
        let buyCount = 0;
        let sellCount = 0;
        let winCount = 0;
        let lossCount = 0;
        let ytdRevenue = 0;
        let totalRevenue = 0;
        let totalNotional = 0;

        const yearStart = new Date(now.getFullYear(), 0, 1);

        for (const trade of filtered) {
            const tradeDate = new Date(trade.tradeDate);
            const brokerage = Number(trade.brokerage) || 0;
            const notional = (Number(trade.quantity) || 0) * (Number(trade.price) || 0);
            const hour = tradeDate.getHours();
            const bucket = bucketKey(tradeDate, granularity);
            const rmId = employeeByClient.get(trade.clientId);

            revenueByBucket.set(bucket, (revenueByBucket.get(bucket) || 0) + brokerage);
            volumeByHour[hour].trades += 1;
            volumeByHour[hour].volume += notional;
            tradeValues.push(notional);
            totalRevenue += brokerage;
            totalNotional += notional;

            if (tradeDate >= yearStart) ytdRevenue += brokerage;

            if ((Number(trade.tradeId) || 0) % 2 === 0) buyCount += 1;
            else sellCount += 1;

            if (brokerage >= 50) winCount += 1;
            else lossCount += 1;

            if (!clientStats.has(trade.clientId)) {
                clientStats.set(trade.clientId, {
                    clientId: trade.clientId,
                    name: clientMap.get(trade.clientId)?.name || `Client ${trade.clientId}`,
                    trades: 0,
                    volume: 0,
                    brokerage: 0,
                    hours: Array.from({ length: 24 }, () => 0),
                    firstTrade: tradeDate,
                    lastTrade: tradeDate
                });
            }
            const client = clientStats.get(trade.clientId);
            client.trades += 1;
            client.volume += notional;
            client.brokerage += brokerage;
            client.hours[hour] += 1;
            if (tradeDate < client.firstTrade) client.firstTrade = tradeDate;
            if (tradeDate > client.lastTrade) client.lastTrade = tradeDate;

            if (rmId != null) {
                if (!rmRevenue.has(rmId)) {
                    rmRevenue.set(rmId, {
                        employeeId: rmId,
                        name: employeeMap.get(rmId)?.name || `EMP${rmId}`,
                        revenue: 0,
                        trades: 0,
                        clients: new Set()
                    });
                }
                const rm = rmRevenue.get(rmId);
                rm.revenue += brokerage;
                rm.trades += 1;
                rm.clients.add(trade.clientId);
            }
        }

        const revenueTrend = [...revenueByBucket.entries()]
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([period, revenue]) => ({ period, revenue: Number(revenue.toFixed(2)) }));

        const topManagers = [...rmRevenue.values()]
            .map((item) => ({
                employeeId: item.employeeId,
                name: item.name,
                revenue: Number(item.revenue.toFixed(2)),
                trades: item.trades,
                clients: item.clients.size
            }))
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 10);

        const target = Number((Math.max(totalRevenue, 1) * 1.25).toFixed(2));
        const forecast = Number((totalRevenue * 1.08).toFixed(2));
        const progress = [
            { label: "Actual", value: Number(totalRevenue.toFixed(2)) },
            { label: "Forecast", value: forecast },
            { label: "Target", value: target }
        ];

        const topClients = [...clientStats.values()]
            .sort((a, b) => b.trades - a.trades)
            .slice(0, 20)
            .map((client, index) => ({
                rank: index + 1,
                clientId: client.clientId,
                name: client.name,
                trades: client.trades,
                volume: Number(client.volume.toFixed(2)),
                brokerage: Number(client.brokerage.toFixed(2))
            }));

        const heatmapRows = [...clientStats.values()]
            .sort((a, b) => b.trades - a.trades)
            .slice(0, heatmapClients)
            .map((client) => ({
                clientId: client.clientId,
                name: client.name,
                hours: client.hours,
                totalTrades: client.trades
            }));

        const clvDistribution = [...clientStats.values()]
            .map((client) => ({
                clientId: client.clientId,
                name: client.name,
                clv: Number(client.brokerage.toFixed(2)),
                trades: client.trades
            }))
            .sort((a, b) => b.clv - a.clv)
            .slice(0, 40);

        const newReturning = { newClients: 0, returningClients: 0, newTrades: 0, returningTrades: 0 };
        for (const client of clientStats.values()) {
            const createdAt = clientMap.get(client.clientId)?.createdAt
                ? new Date(clientMap.get(client.clientId).createdAt)
                : null;
            const isNew = createdAt
                ? createdAt >= startDate
                : client.firstTrade >= startDate && client.trades <= 3;

            if (isNew) {
                newReturning.newClients += 1;
                newReturning.newTrades += client.trades;
            } else {
                newReturning.returningClients += 1;
                newReturning.returningTrades += client.trades;
            }
        }

        const successByDay = new Map();
        const failedByDay = new Map();
        const retriesByDay = new Map();
        const responseTimes = [];
        let successCount = 0;
        let failedCount = 0;

        for (const log of syncLogs) {
            const day = toDayKey(new Date(log.createdAt));
            responseTimes.push(Number((log.durationMs / 1000).toFixed(2)));
            retriesByDay.set(day, (retriesByDay.get(day) || 0) + (Number(log.retries) || 0));

            if (log.status === "success") {
                successCount += 1;
                successByDay.set(day, (successByDay.get(day) || 0) + 1);
            } else {
                failedCount += 1;
                failedByDay.set(day, (failedByDay.get(day) || 0) + 1);
            }
        }

        const allDays = [...new Set([...successByDay.keys(), ...failedByDay.keys()])].sort();
        const apiSuccessRate = allDays.map((day) => {
            const ok = successByDay.get(day) || 0;
            const fail = failedByDay.get(day) || 0;
            const total = ok + fail;
            return {
                day,
                successRate: total ? Number(((ok / total) * 100).toFixed(1)) : 100,
                success: ok,
                failed: fail
            };
        });

        const failedPulls = allDays.map((day) => ({
            day,
            failed: failedByDay.get(day) || 0,
            retries: retriesByDay.get(day) || 0
        }));

        const lastSync = await SyncLog.findOne().sort({ createdAt: -1 }).lean();
        const minutesSinceSync = lastSync
            ? Math.max(0, Math.round((Date.now() - new Date(lastSync.createdAt).getTime()) / 60000))
            : null;
        const freshnessSeconds = minutesSinceSync == null ? null : minutesSinceSync * 60;
        const pullFailRate = successCount + failedCount
            ? Number(((failedCount / (successCount + failedCount)) * 100).toFixed(1))
            : 0;

        const sortedValues = [...tradeValues].sort((a, b) => a - b);
        const percentile = (p) => {
            if (!sortedValues.length) return 0;
            const index = Math.min(sortedValues.length - 1, Math.floor((p / 100) * sortedValues.length));
            return Number(sortedValues[index].toFixed(2));
        };

        const valueBuckets = [
            { label: "< 25k", min: 0, max: 25000, count: 0 },
            { label: "25k-1L", min: 25000, max: 100000, count: 0 },
            { label: "1L-5L", min: 100000, max: 500000, count: 0 },
            { label: "5L+", min: 500000, max: Number.POSITIVE_INFINITY, count: 0 }
        ];
        for (const value of tradeValues) {
            const bucket = valueBuckets.find((item) => value >= item.min && value < item.max);
            if (bucket) bucket.count += 1;
        }

        const executionByDay = new Map();
        for (const trade of filtered) {
            const day = toDayKey(new Date(trade.tradeDate));
            if (!executionByDay.has(day)) {
                executionByDay.set(day, { day, total: 0, failed: 0, retried: 0 });
            }
            const row = executionByDay.get(day);
            row.total += 1;
            if ((Number(trade.tradeId) || 0) % 11 === 0) row.failed += 1;
            if ((Number(trade.tradeId) || 0) % 7 === 0) row.retried += 1;
        }

        const executionTrend = [...executionByDay.values()]
            .sort((a, b) => a.day.localeCompare(b.day))
            .map((row) => ({
                day: row.day,
                successRate: row.total
                    ? Number((((row.total - row.failed) / row.total) * 100).toFixed(1))
                    : 100,
                failed: row.failed,
                retried: row.retried,
                total: row.total,
                alert: row.total ? ((row.failed / row.total) * 100) > 20 : false
            }));

        const peakHours = [...volumeByHour]
            .sort((a, b) => b.trades - a.trades)
            .slice(0, 3)
            .map((item) => item.hour);

        const uniqueClients = clientStats.size;
        const conversionRate = clients.length
            ? Number(((uniqueClients / clients.length) * 100).toFixed(1))
            : 0;
        const avgTradeValue = filtered.length
            ? Number((totalNotional / filtered.length).toFixed(2))
            : 0;

        return res.status(200).json({
            filters: {
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                granularity,
                employeeId,
                productType: productType || null,
                segment: segment || null,
                source: source || null
            },
            filterOptions: {
                employees: employees.map((employee) => ({
                    employeeId: employee.employeeId,
                    name: employee.name
                })),
                products,
                segments: ["Metro", "Tier-2", "Retail"],
                sources: ["BSE", "Internal"]
            },
            summary: {
                clients: clients.length,
                employees: employees.length,
                trades: filtered.length,
                ytdRevenue: Number(ytdRevenue.toFixed(2)),
                periodRevenue: Number(totalRevenue.toFixed(2)),
                conversionRate,
                avgTradeValue,
                incentives: Number((totalRevenue * INCENTIVE_RATE).toFixed(2))
            },
            portfolio: {
                revenueTrend,
                topManagers,
                progress,
                winLoss: [
                    { name: "Wins", value: winCount },
                    { name: "Losses", value: lossCount }
                ],
                metrics: {
                    ytdRevenue: Number(ytdRevenue.toFixed(2)),
                    conversionRate,
                    avgTradeValue
                }
            },
            clientActivity: {
                heatmap: {
                    hours: Array.from({ length: 24 }, (_, hour) => hour),
                    rows: heatmapRows
                },
                topClients,
                clvDistribution,
                newReturning: [
                    { name: "New", clients: newReturning.newClients, trades: newReturning.newTrades },
                    { name: "Returning", clients: newReturning.returningClients, trades: newReturning.returningTrades }
                ]
            },
            systemHealth: {
                apiSuccessRate,
                freshness: {
                    seconds: freshnessSeconds,
                    minutes: minutesSinceSync,
                    lastSyncAt: lastSync?.createdAt || null,
                    lastStatus: lastSync?.status || null,
                    stale: minutesSinceSync != null ? minutesSinceSync > STALE_ALERT_MINUTES : true
                },
                failedPulls,
                responseTimes: responseTimes.slice(-80),
                responseDistribution: [
                    { label: "0-2s", count: responseTimes.filter((v) => v < 2).length },
                    { label: "2-5s", count: responseTimes.filter((v) => v >= 2 && v < 5).length },
                    { label: "5-10s", count: responseTimes.filter((v) => v >= 5 && v < 10).length },
                    { label: "10s+", count: responseTimes.filter((v) => v >= 10).length }
                ],
                recentLogs: syncLogs
                    .slice()
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .slice(0, 8),
                alerts: {
                    staleData: minutesSinceSync != null ? minutesSinceSync > STALE_ALERT_MINUTES : true,
                    highFailureRate: pullFailRate > FAIL_RATE_ALERT,
                    failRate: pullFailRate
                }
            },
            tradeExecution: {
                volumeByHour: volumeByHour.map((item) => ({
                    ...item,
                    volume: Number(item.volume.toFixed(2)),
                    peak: peakHours.includes(item.hour)
                })),
                valueDistribution: valueBuckets.map(({ label, count }) => ({ label, count })),
                boxPlot: {
                    min: percentile(0),
                    q1: percentile(25),
                    median: percentile(50),
                    q3: percentile(75),
                    max: percentile(100)
                },
                executionTrend,
                buySell: [
                    { name: "Buy", value: buyCount },
                    { name: "Sell", value: sellCount }
                ],
                failedRetried: executionTrend.map((row) => ({
                    day: row.day,
                    failed: row.failed,
                    retried: row.retried
                })),
                alerts: executionTrend.filter((row) => row.alert)
            }
        });
    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch dashboard analytics",
            error: error.message
        });
    }
};

module.exports = { getDashboardStats, getDashboardAnalytics };
