const Trade = require("../models/Trade");

const getTrades = async (req, res) => {
    try {
        const page = Number.parseInt(req.query.page, 10) || 1;
        const limit = Number.parseInt(req.query.limit, 10) || 10;
        const search = String(req.query.search || "").trim();
        const sortDir = String(req.query.sort || "desc").toLowerCase() === "asc" ? 1 : -1;

        if (page < 1 || limit < 1 || limit > 100) {
            return res.status(400).json({
                message: "page must be at least 1 and limit must be between 1 and 100"
            });
        }

        const filter = {};

        if (req.query.clientId) {
            const clientId = Number(req.query.clientId);
            if (!Number.isFinite(clientId)) {
                return res.status(400).json({ message: "clientId must be a number" });
            }
            filter.clientId = clientId;
        }

        if (req.query.tradeId) {
            const tradeId = Number(req.query.tradeId);
            if (!Number.isFinite(tradeId)) {
                return res.status(400).json({ message: "tradeId must be a number" });
            }
            filter.tradeId = tradeId;
        }

        if (req.query.stock) {
            filter.stock = { $regex: req.query.stock, $options: "i" };
        }

        if (search) {
            const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const asNumber = Number(search);
            const or = [{ stock: { $regex: escaped, $options: "i" } }];
            if (Number.isFinite(asNumber)) {
                or.push({ tradeId: asNumber }, { clientId: asNumber });
            }
            filter.$or = or;
        }

        if (req.query.startDate || req.query.endDate) {
            filter.tradeDate = {};

            if (req.query.startDate) {
                const startDate = new Date(req.query.startDate);
                if (Number.isNaN(startDate.getTime())) {
                    return res.status(400).json({ message: "startDate is invalid" });
                }
                startDate.setHours(0, 0, 0, 0);
                filter.tradeDate.$gte = startDate;
            }

            if (req.query.endDate) {
                const endDate = new Date(req.query.endDate);
                if (Number.isNaN(endDate.getTime())) {
                    return res.status(400).json({ message: "endDate is invalid" });
                }
                endDate.setHours(23, 59, 59, 999);
                filter.tradeDate.$lte = endDate;
            }
        }

        const [trades, total] = await Promise.all([
            Trade.find(filter)
                .select("-_id -__v")
                .sort({ tradeDate: sortDir, tradeId: sortDir })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            Trade.countDocuments(filter)
        ]);

        return res.status(200).json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit) || 1,
            data: trades
        });
    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch trades",
            error: error.message
        });
    }
};

module.exports = { getTrades };
