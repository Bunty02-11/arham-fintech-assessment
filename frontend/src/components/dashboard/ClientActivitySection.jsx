import { Fragment, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { CHART_COLORS, formatMoney, formatNumber } from "./formatters";

function ClientActivitySection({ data }) {
  const [hoverCell, setHoverCell] = useState(null);
  const maxHeat = useMemo(() => {
    let max = 1;
    for (const row of data?.heatmap?.rows || []) {
      for (const value of row.hours) max = Math.max(max, value);
    }
    return max;
  }, [data]);

  const heatColor = (value) => {
    const intensity = value / maxHeat;
    return `rgba(70, 95, 241, ${0.08 + intensity * 0.85})`;
  };

  return (
    <div className="dash-section">
      <div className="section-head">
        <div>
          <span className="eyebrow">CLIENT ACTIVITY</span>
          <h2>Client Activity Heatmap</h2>
          <p>Which clients are most active, when they trade, and how valuable they are.</p>
        </div>
        {hoverCell && (
          <div className="hover-chip">
            {hoverCell.name} · {hoverCell.hour}:00 · {hoverCell.value} trades
          </div>
        )}
      </div>

      <article className="chart-card">
        <h3>Clients × time-of-day heatmap</h3>
        <div className="heatmap-wrap">
          <div className="heatmap-grid" style={{ gridTemplateColumns: `140px repeat(24, minmax(18px, 1fr))` }}>
            <div className="heat-corner">Client</div>
            {(data?.heatmap?.hours || []).map((hour) => (
              <div className="heat-hour" key={hour}>{hour}</div>
            ))}
            {(data?.heatmap?.rows || []).map((row) => (
              <Fragment key={row.clientId}>
                <div className="heat-label" title={row.name}>
                  {row.name}
                </div>
                {row.hours.map((value, hour) => (
                  <button
                    type="button"
                    className="heat-cell"
                    key={`${row.clientId}-${hour}`}
                    style={{ background: heatColor(value) }}
                    onMouseEnter={() => setHoverCell({ name: row.name, hour, value })}
                    onMouseLeave={() => setHoverCell(null)}
                    title={`${row.name} at ${hour}:00 → ${value} trades`}
                  />
                ))}
              </Fragment>
            ))}
          </div>
          {!data?.heatmap?.rows?.length && <div className="empty-state">No heatmap data for this range.</div>}
        </div>
      </article>

      <div className="chart-grid two">
        <article className="chart-card">
          <h3>Top 20 clients by trade frequency</h3>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={data?.topClients || []} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(value, name) => name === "trades" ? formatNumber(value) : formatMoney(value)} />
                <Bar dataKey="trades" fill="#465ff1" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="chart-card">
          <h3>Client lifetime value distribution</h3>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={320}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" dataKey="trades" name="Trades" tick={{ fontSize: 11 }} />
                <YAxis type="number" dataKey="clv" name="CLV" tick={{ fontSize: 11 }} />
                <ZAxis type="number" dataKey="clv" range={[40, 180]} />
                <Tooltip cursor={{ strokeDasharray: "3 3" }} formatter={(value, name) => name === "clv" ? formatMoney(value) : formatNumber(value)} />
                <Scatter data={data?.clvDistribution || []} fill="#8b5cf6" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      <article className="chart-card">
        <h3>New vs returning client trades</h3>
        <div className="chart-frame">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data?.newReturning || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="trades" stackId="1" stroke="#465ff1" fill="#465ff1" fillOpacity={0.35} />
              <Area type="monotone" dataKey="clients" stackId="2" stroke="#0f9f6e" fill="#0f9f6e" fillOpacity={0.25} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mini-stats">
          {(data?.newReturning || []).map((item, index) => (
            <div key={item.name}>
              <span style={{ color: CHART_COLORS[index] }}>{item.name}</span>
              <strong>{formatNumber(item.trades)} trades</strong>
              <em>{formatNumber(item.clients)} clients</em>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}

export default ClientActivitySection;
