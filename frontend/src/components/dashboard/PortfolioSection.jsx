import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CHART_COLORS, formatMoney, formatNumber } from "./formatters";

function PortfolioSection({ data }) {
  const maxRevenue = Math.max(...(data?.topManagers || []).map((item) => item.revenue), 1);

  return (
    <div className="dash-section">
      <div className="section-head">
        <div>
          <span className="eyebrow">MANAGEMENT</span>
          <h2>Portfolio Performance</h2>
          <p>Real-time aggregate performance across relationship managers and clients.</p>
        </div>
      </div>

      <div className="chart-grid two">
        <article className="chart-card">
          <h3>Brokerage revenue trend</h3>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data?.revenueTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value) => formatMoney(value)} />
                <Line type="monotone" dataKey="revenue" stroke="#465ff1" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="chart-card">
          <h3>Revenue vs target vs forecast</h3>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data?.progress || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value) => formatMoney(value)} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {(data?.progress || []).map((entry, index) => (
                    <Cell key={entry.label} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="progress-stack">
            {(data?.progress || []).map((item, index) => (
              <div key={item.label}>
                <div className="progress-label">
                  <span>{item.label}</span>
                  <strong>{formatMoney(item.value)}</strong>
                </div>
                <div className="progress-track">
                  <span
                    style={{
                      width: `${Math.min(100, (item.value / (data?.progress?.[2]?.value || 1)) * 100)}%`,
                      background: CHART_COLORS[index % CHART_COLORS.length],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>

      <div className="chart-grid two">
        <article className="chart-card">
          <h3>Top 10 relationship managers</h3>
          <div className="leaderboard">
            {(data?.topManagers || []).map((manager, index) => (
              <div className="leader-row" key={manager.employeeId}>
                <span className="rank">#{index + 1}</span>
                <div className="leader-meta">
                  <strong>{manager.name}</strong>
                  <span>{formatNumber(manager.trades)} trades · {manager.clients} clients</span>
                  <div className="leader-bar">
                    <span style={{ width: `${(manager.revenue / maxRevenue) * 100}%` }} />
                  </div>
                </div>
                <strong className="leader-value">{formatMoney(manager.revenue)}</strong>
              </div>
            ))}
            {!data?.topManagers?.length && <div className="empty-state">No RM revenue in this range.</div>}
          </div>
        </article>

        <article className="chart-card">
          <h3>Win / loss rate of trades</h3>
          <div className="chart-frame split">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={data?.winLoss || []}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {(data?.winLoss || []).map((entry, index) => (
                    <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
            <div className="kpi-stack">
              <div>
                <span>YTD Revenue</span>
                <strong>{formatMoney(data?.metrics?.ytdRevenue)}</strong>
              </div>
              <div>
                <span>Conversion</span>
                <strong>{data?.metrics?.conversionRate || 0}%</strong>
              </div>
              <div>
                <span>Avg Trade</span>
                <strong>{formatMoney(data?.metrics?.avgTradeValue)}</strong>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

export default PortfolioSection;
