import {
  Area,
  AreaChart,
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

function TradeExecutionSection({ data }) {
  return (
    <div className="dash-section">
      <div className="section-head">
        <div>
          <span className="eyebrow">TRADE EXECUTION</span>
          <h2>Trade Execution Analytics</h2>
          <p>Deep dive into trade patterns, anomalies, and execution quality.</p>
        </div>
        <div className="alert-row">
          {(data?.alerts || []).length ? (
            <span className="alert-pill danger">
              {data.alerts.length} day(s) with &gt;20% failure rate
            </span>
          ) : (
            <span className="alert-pill ok">No high-failure windows</span>
          )}
        </div>
      </div>

      <div className="chart-grid two">
        <article className="chart-card">
          <h3>Trade volume by hour</h3>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data?.volumeByHour || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="trades" stroke="#465ff1" strokeWidth={3} />
                <Line type="monotone" dataKey="volume" stroke="#0f9f6e" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="chart-card">
          <h3>Average trade value distribution</h3>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data?.valueDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {(data?.valueDistribution || []).map((entry, index) => (
                    <Cell key={entry.label} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="box-summary">
            <div><span>Min</span><strong>{formatMoney(data?.boxPlot?.min)}</strong></div>
            <div><span>Q1</span><strong>{formatMoney(data?.boxPlot?.q1)}</strong></div>
            <div><span>Median</span><strong>{formatMoney(data?.boxPlot?.median)}</strong></div>
            <div><span>Q3</span><strong>{formatMoney(data?.boxPlot?.q3)}</strong></div>
            <div><span>Max</span><strong>{formatMoney(data?.boxPlot?.max)}</strong></div>
          </div>
        </article>
      </div>

      <div className="chart-grid two">
        <article className="chart-card">
          <h3>Execution success rate over time</h3>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data?.executionTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="successRate" name="Success %" stroke="#0f9f6e" strokeWidth={3} />
                <Line type="monotone" dataKey="failed" name="Failed" stroke="#dc5461" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="chart-card">
          <h3>Buy vs sell ratio</h3>
          <div className="chart-frame split">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={data?.buySell || []} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>
                  {(data?.buySell || []).map((entry, index) => (
                    <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
            <div className="kpi-stack">
              {(data?.buySell || []).map((item) => (
                <div key={item.name}>
                  <span>{item.name}</span>
                  <strong>{formatNumber(item.value)}</strong>
                </div>
              ))}
            </div>
          </div>
        </article>
      </div>

      <article className="chart-card">
        <h3>Failed / retried trades trend</h3>
        <div className="chart-frame">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data?.failedRetried || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="failed" stackId="1" stroke="#dc5461" fill="#dc5461" fillOpacity={0.35} />
              <Area type="monotone" dataKey="retried" stackId="1" stroke="#e87b26" fill="#e87b26" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        {(data?.alerts || []).length > 0 && (
          <div className="alert-list">
            {data.alerts.map((alert) => (
              <span className="alert-pill danger" key={alert.day}>
                {alert.day}: {alert.failed}/{alert.total} failed
              </span>
            ))}
          </div>
        )}
      </article>
    </div>
  );
}

export default TradeExecutionSection;
