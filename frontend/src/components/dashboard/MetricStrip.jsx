import { formatCompact, formatMoney, formatNumber, formatPercent } from "./formatters";

function MetricStrip({ summary }) {
  const items = [
    { label: "YTD Revenue", value: formatMoney(summary?.ytdRevenue), tone: "blue" },
    { label: "Period Revenue", value: formatMoney(summary?.periodRevenue), tone: "green" },
    { label: "Conversion Rate", value: formatPercent(summary?.conversionRate), tone: "violet" },
    { label: "Avg Trade Value", value: formatCompact(summary?.avgTradeValue), tone: "orange" },
    { label: "Trades in Range", value: formatNumber(summary?.trades), tone: "blue" },
  ];

  return (
    <div className="metric-strip">
      {items.map((item) => (
        <div className={`metric-chip ${item.tone}`} key={item.label}>
          <span>{item.label}</span>
          <strong>{item.value}</strong>
        </div>
      ))}
    </div>
  );
}

export default MetricStrip;
