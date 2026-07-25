import { Link } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { formatMoney, formatNumber } from "./formatters";

const COLORS = ["#465ff1", "#8b5cf6", "#f5c542", "#22c55e"];

const METRICS = [
  {
    key: "employees",
    label: "Employees",
    color: COLORS[0],
    href: "/employees",
    format: formatNumber,
    pieKey: "employees",
  },
  {
    key: "clients",
    label: "Clients",
    color: COLORS[1],
    href: "/clients",
    format: formatNumber,
    pieKey: "clients",
  },
  {
    key: "trades",
    label: "Trades",
    color: COLORS[2],
    href: "/trades",
    format: formatNumber,
    pieKey: "trades",
  },
  {
    key: "incentives",
    label: "Incentives",
    color: COLORS[3],
    href: "/incentives",
    format: formatMoney,
    pieKey: "incentiveCount",
  },
];

function OverviewSection({ stats }) {
  const values = {
    employees: Number(stats?.employees) || 0,
    clients: Number(stats?.clients) || 0,
    trades: Number(stats?.trades) || 0,
    incentives: Number(stats?.incentives) || 0,
    incentiveCount: Number(stats?.incentiveCount) || 0,
  };

  const pieData = METRICS.map((metric) => ({
    name: metric.label,
    value: Math.max(values[metric.pieKey], 0),
    color: metric.color,
  })).filter((item) => item.value > 0);

  const totalRecords = values.employees + values.clients + values.trades;

  return (
    <section className="overview-section">
      <div className="section-head">
        <div>
          <span className="eyebrow">SYSTEM SNAPSHOT</span>
          <h2>Records Overview</h2>
          <p>Live counts across employees, clients, trades, and incentive payouts.</p>
        </div>
      </div>

      <div className="overview-layout">
        <article className="overview-chart-card">
          <h3>Distribution By Category</h3>
          <div className="overview-chart-body">
            <div className="overview-pie-wrap">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={pieData.length ? pieData : [{ name: "Empty", value: 1, color: "#e5eaf1" }]}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={68}
                    outerRadius={96}
                    paddingAngle={pieData.length > 1 ? 3 : 0}
                    stroke="none"
                  >
                    {(pieData.length ? pieData : [{ color: "#e5eaf1" }]).map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="overview-pie-center">
                <strong>{formatNumber(totalRecords)}</strong>
                <span>Total records</span>
              </div>
            </div>

            <ul className="overview-legend">
              {METRICS.map((metric) => (
                <li key={metric.key}>
                  <span className="legend-dot" style={{ background: metric.color }} />
                  <div>
                    <strong>{metric.label}</strong>
                    <span>{metric.format(values[metric.key])}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </article>

        <div className="overview-stats-grid">
          {METRICS.map((metric) => (
            <Link key={metric.key} to={metric.href} className="overview-stat-card">
              <div className="overview-stat-top">
                <strong>{metric.format(values[metric.key])}</strong>
              </div>
              <p>{metric.label}</p>
              <div className="overview-stat-footer">
                <span>All time activity</span>
                <span className="overview-stat-action" aria-hidden="true">↗</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default OverviewSection;
