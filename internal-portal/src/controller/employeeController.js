const Employee = require("../models/Employee");

const getEmployees = async (req, res) => {
    try {
        const search = String(req.query.search || "").trim();
        const sort = String(req.query.sort || "asc").toLowerCase() === "desc" ? -1 : 1;
        const filter = {};

        if (search) {
            const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const regex = new RegExp(escaped, "i");
            filter.$or = [
                { name: regex },
                { email: regex },
                { designation: regex }
            ];
        }

        const employees = await Employee.find(filter)
            .select("employeeId name email designation -_id")
            .sort({ name: sort, employeeId: 1 })
            .lean();

        return res.status(200).json(employees);
    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch employees",
            error: error.message
        });
    }
};

module.exports = { getEmployees };
