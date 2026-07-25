import { useEffect, useMemo, useState } from "react";
import { getDashboard, getDashboardAnalytics } from "../api/api";
import TableLoader from "../components/TableLoader";
import DashboardFilters from "../components/dashboard/DashboardFilters";
import MetricStrip from "../components/dashboard/MetricStrip";
import OverviewSection from "../components/dashboard/OverviewSection";
import PortfolioSection from "../components/dashboard/PortfolioSection";
import ClientActivitySection from "../components/dashboard/ClientActivitySection";
import SystemHealthSection from "../components/dashboard/SystemHealthSection";
import TradeExecutionSection from "../components/dashboard/TradeExecutionSection";

const tabs = [
  { id: "portfolio", label: "Portfolio Performance" },
  { id: "clients", label: "Client Activity" },
  { id: "health", label: "BSE / System Health" },
  { id: "execution", label: "Trade Execution" },
];

const today = new Date();
const monthAgo = new Date();
monthAgo.setDate(today.getDate() - 30);

const toInputDate = (date) => date.toISOString().slice(0, 10);

function Dashboard() {
  const [activeTab, setActiveTab] = useState("portfolio");
  const [filters, setFilters] = useState({
    startDate: toInputDate(monthAgo),
    endDate: toInputDate(today),
    granularity: "day",
    employeeId: "",
    segment: "",
    productType: "",
    source: "",
  });
  const [data, setData] = useState(null);
  const [overviewStats, setOverviewStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [error, setError] = useState("");
  const [overviewError, setOverviewError] = useState("");

  const queryParams = useMemo(() => ({
    startDate: filters.startDate,
    endDate: filters.endDate,
    granularity: filters.granularity,
    ...(filters.employeeId ? { employeeId: filters.employeeId } : {}),
    ...(filters.segment ? { segment: filters.segment } : {}),
    ...(filters.productType ? { productType: filters.productType } : {}),
    ...(filters.source ? { source: filters.source } : {}),
  }), [filters]);

  useEffect(() => {
    let active = true;

    getDashboard()
      .then(({ data: payload }) => {
        if (!active) return;
        setOverviewStats(payload);
        setOverviewError("");
      })
      .catch(() => {
        if (active) {
          setOverviewError("Something went wrong");
        }
      })
      .finally(() => active && setOverviewLoading(false));

    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;

    getDashboardAnalytics(queryParams)
      .then(({ data: payload }) => {
        if (!active) return;
        setData(payload);
        setError("");
      })
      .catch(() => {
        if (active) {
          setError("Something went wrong");
        }
      })
      .finally(() => active && setLoading(false));

    return () => { active = false; };
  }, [queryParams]);

  const onFilterChange = (patch) => {
    setLoading(true);
    setFilters((current) => ({ ...current, ...patch }));
  };

  return (
    <section className="page wide dashboard-analytics">
      {overviewLoading ? <TableLoader /> : overviewError ? (
        <div className="error-state">{overviewError}</div>
      ) : (
        <OverviewSection stats={overviewStats} />
      )}

      <div className="page-heading">
        <div>
          <span className="eyebrow">ANALYTICS SUITE</span>
          <h1>Performance Dashboard</h1>
          <p>Portfolio, client activity, BSE health, and trade execution in one place.</p>
        </div>
      </div>

      <DashboardFilters
        filters={filters}
        options={data?.filterOptions || { employees: [], products: [], segments: [], sources: [] }}
        onChange={onFilterChange}
      />

      {loading ? <TableLoader /> : error ? <div className="error-state">{error}</div> : (
        <>
          <MetricStrip summary={data?.summary} />

          <div className="dash-tabs" role="tablist">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                className={activeTab === tab.id ? "active" : ""}
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "portfolio" && <PortfolioSection data={data?.portfolio} />}
          {activeTab === "clients" && <ClientActivitySection data={data?.clientActivity} />}
          {activeTab === "health" && <SystemHealthSection data={data?.systemHealth} />}
          {activeTab === "execution" && <TradeExecutionSection data={data?.tradeExecution} />}
        </>
      )}
    </section>
  );
}

export default Dashboard;
