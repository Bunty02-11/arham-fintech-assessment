const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const compact = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatMoney = (value) => money.format(Number(value) || 0);
export const formatCompact = (value) => compact.format(Number(value) || 0);
export const formatNumber = (value) => (Number(value) || 0).toLocaleString("en-IN");
export const formatPercent = (value) => `${Number(value) || 0}%`;

export const CHART_COLORS = ["#465ff1", "#0f9f6e", "#e87b26", "#8b5cf6", "#dc5461", "#14b8a6"];
