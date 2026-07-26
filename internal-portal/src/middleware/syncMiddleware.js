const { ensureDataFresh } = require("../services/syncManager");

const syncMiddleware = (req, res, next) => {

    ensureDataFresh()
        .catch((err) => {
            console.error("Background Sync Error:", err.message);
        });

    next();
};

module.exports = syncMiddleware;