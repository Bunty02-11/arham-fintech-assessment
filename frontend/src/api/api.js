import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8082/api",
  timeout: 30000,
});

export const getDashboard = () => api.get("/dashboard");

export const getDashboardAnalytics = (params = {}) =>
  api.get("/dashboard/analytics", { params });

export const getClients = ({ page = 1, limit = 10, search = "", sort = "asc" } = {}) =>
  api.get("/clients", { params: { page, limit, search, sort } });

export const getEmployees = ({ search = "", sort = "asc" } = {}) =>
  api.get("/employees", { params: { search, sort } });

export const getTrades = ({
  page = 1,
  limit = 20,
  search = "",
  sort = "desc",
  clientId = "",
  startDate = "",
  endDate = "",
} = {}) =>
  api.get("/trades", {
    params: {
      page,
      limit,
      search,
      sort,
      ...(clientId ? { clientId } : {}),
      ...(startDate ? { startDate } : {}),
      ...(endDate ? { endDate } : {}),
    },
  });

export const getMappedClients = (employeeId) =>
  api.get(`/mappings/${employeeId}`);

export const getIncentives = ({ search = "", sort = "asc" } = {}) =>
  api.get("/incentives", { params: { search, sort } });

export default api;
