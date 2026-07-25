const Mapping = require("../models/Mapping");

const getMappings = async (req, res) => {

    const mappings = await Mapping.find();

    res.json({
        success: true,
        count: mappings.length,
        data: mappings
    });

}

module.exports = {
    getMappings
}