const Client = require("../models/Client");

const getClients = async (req, res) => {
    try {
        const page = Number.parseInt(req.query.page, 10) || 1;
        const limit = Number.parseInt(req.query.limit, 10) || 10;
        const search = String(req.query.search || "").trim();
        const sort = String(req.query.sort || "asc").toLowerCase() === "desc" ? -1 : 1;

        if (page < 1 || limit < 1 || limit > 100) {
            return res.status(400).json({
                message: "page must be at least 1 and limit must be between 1 and 100"
            });
        }

        const filter = {};
        if (search) {
            const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const regex = new RegExp(escaped, "i");
            filter.$or = [
                { name: regex },
                { pan: regex },
                { email: regex },
                { phone: regex },
                { city: regex }
            ];
        }

        const [clients, total] = await Promise.all([
            Client.find(filter)
                .select("clientId name city pan email phone -_id")
                .sort({ name: sort, clientId: 1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            Client.countDocuments(filter)
        ]);

        return res.status(200).json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit) || 1,
            data: clients
        });
    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch clients",
            error: error.message
        });
    }
};

module.exports = { getClients };
