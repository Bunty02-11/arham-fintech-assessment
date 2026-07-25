const Mapping = require("../models/Mapping");

const parseEmployeeId = (value) => {
    const normalized = String(value).replace(/^EMP/i, "");
    if (!/^\d+$/.test(normalized)) {
        return null;
    }

    const employeeId = Number(normalized);
    return normalized.length <= 3 ? [employeeId, employeeId + 1000] : [employeeId];
};

const getMappedClients = async (req, res) => {
    try {
        const employeeIds = parseEmployeeId(req.params.employeeId);

        if (employeeIds === null) {
            return res.status(400).json({ message: "Invalid employeeId" });
        }

        const clients = await Mapping.aggregate([
            { $match: { employeeId: { $in: employeeIds } } },
            {
                $lookup: {
                    from: "clients",
                    localField: "clientId",
                    foreignField: "clientId",
                    as: "client"
                }
            },
            { $unwind: "$client" },
            {
                $group: {
                    _id: "$client.clientId",
                    clientId: { $first: "$client.clientId" },
                    name: { $first: "$client.name" }
                }
            },
            { $project: { _id: 0, clientId: 1, name: 1 } },
            { $sort: { clientId: 1 } }
        ]);

        return res.status(200).json(clients);
    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch mapped clients",
            error: error.message
        });
    }
};

module.exports = { getMappedClients };
