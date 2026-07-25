const crypto = require("crypto");

module.exports = () => {
    return crypto.randomUUID();
};