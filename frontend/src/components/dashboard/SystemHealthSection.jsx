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
import { CHART_COLORS, formatNumber, formatPercent } from "./formatters";

function SystemHealthSection({ data }) {
  const freshnessPct = Math.max(0, Math.min(100, 100 - ((data?.freshness?.minutes || 0) / 30) * 100));
  const gaugeData = [
    { name: "Fresh", value: freshnessPct },
    { name: "Lag", value: 100 - freshnessPct },
  ];

  return (
    <div className="dash-section">
      <div className="section-head">
        <div>
          <span className="eyebrow">SYSTEM HEALTH</span>
          <h2>BSE Data Quality & Sync Health</h2>
          <p>Monitor API reliability, data freshness, and sync bottlenecks.</p>
        </div>
        <div className="alert-row">
          {data?.alerts?.staleData && <span className="alert-pill danger">Data &gt; 15 min stale</span>}
          {data?.alerts?.highFailureRate && (
            <span className="alert-pill danger">Fail rate {formatPercent(data?.alerts?.failRate)}</span>
          )}
          {!data?.alerts?.staleData && !data?.alerts?.highFailureRate && (
            <span className="alert-pill ok">Systems healthy</span>
          )}
        </div>
      </div>

      <div className="status-banner">
        <div>
          <span>Last sync</span>
          <strong>
            {data?.freshness?.minutes == null
              ? "No sync logs"
              : `${data.freshness.minutes} min ago`}
          </strong>
        </div>
        <div>
          <span>Status</span>
          <strong className={data?.freshness?.lastStatus === "success" ? "ok-text" : "danger-text"}>
            {data?.freshness?.lastStatus || "unknown"}
          </strong>
        </div>
        <div>
          <span>Freshness lag</span>
          <strong>{formatNumber(data?.freshness?.seconds || 0)} sec</strong>
        </div>
        <div>
          <span>Pull fail rate</span>
          <strong>{formatPercent(data?.alerts?.failRate)}</strong>
        </div>
      </div>

      <div className="chart-grid two">
        <article className="chart-card">
          <h3>API pull success rate</h3>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data?.apiSuccessRate || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="successRate" name="Success %" stroke="#0f9f6e" strokeWidth={3} />
                <Line type="monotone" dataKey="failed" name="Failed pulls" stroke="#dc5461" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="chart-card">
          <h3>Data freshness lag</h3>
          <div className="chart-frame split">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={gaugeData} dataKey="value" innerRadius={70} outerRadius={95} startAngle={180} endAngle={0}>
                  <Cell fill="#0f9f6e" />
                  <Cell fill="#e5eaf1" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="kpi-stack">
              <div>
                <span>Freshness score</span>
                <strong>{Math.round(freshnessPct)}%</strong>
              </div>
              <div>
                <span>Stale threshold</span>
                <strong>15 min</strong>
              </div>
            </div>
          </div>
        </article>
      </div>

      <div className="chart-grid two">
        <article className="chart-card">
          <h3>Failed pulls & retries by day</h3>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data?.failedPulls || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="failed" fill="#dc5461" radius={[6, 6, 0, 0]} />
                <Bar dataKey="retries" fill="#e87b26" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="chart-card">
          <h3>Response time distribution</h3>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data?.responseDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {(data?.responseDistribution || []).map((entry, index) => (
                    <Cell key={entry.label} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      <article className="chart-card">
        <h3>Recent sync log</h3>
        <div className="table-scroll">
          <table className="wide-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Source</th>
                <th>Type</th>
                <th>Status</th>
                <th>Duration</th>
                <th>Records</th>
                <th>Retries</th>
              </tr>
            </thead>
            <tbody>
              {(data?.recentLogs || []).map((log, index) => (
                <tr key={`${log.createdAt}-${index}`}>
                  <td>{log.createdAt ? new Date(log.createdAt).toLocaleString("en-IN") : "—"}</td>
                  <td>{log.source}</td>
                  <td>{log.type}</td>
                  <td>
                    <span className={`role-badge ${log.status === "success" ? "ok" : "danger"}`}>
                      {log.status}
                    </span>
                  </td>
                  <td>{((log.durationMs || 0) / 1000).toFixed(1)}s</td>
                  <td>{formatNumber(log.records)}</td>
                  <td>{formatNumber(log.retries)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
}

export default SystemHealthSection;
