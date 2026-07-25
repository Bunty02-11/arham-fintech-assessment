const axios = require("axios");

const api = axios.create({
    baseURL: process.env.BSE_BASE_URL,
    timeout: 30000
});

const getEmployees = async () => {
    const response = await api.get("/employees");
    return response.data.data;
};

const getMappings = async () => {
    const response = await api.get("/mappings");
    return response.data.data;
};

const startClientExport = async () => {
    const response = await api.post("/clients/export");
    return response.data;
};

const getClientExportStatus = async (jobId) => {
    const response = await api.get(`/clients/export/${jobId}`);
    return response.data;
};

const startTradeExport = async () => {
    const response = await api.post("/trades/export");
    return response.data;
};

const getTradeExportStatus = async (jobId) => {
    const response = await api.get(`/trades/export/${jobId}`);
    return response.data;
};

module.exports = {
    getEmployees,
    getMappings,
    startClientExport,
    getClientExportStatus,
    startTradeExport,
    getTradeExportStatus
};