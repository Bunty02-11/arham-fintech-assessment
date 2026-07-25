import { useEffect, useState } from "react";
import { getTrades } from "../api/api";
import TableLoader from "../components/TableLoader";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

function Trades({ search = "" }) {
  const [trades, setTrades] = useState([]);
  const [localSearch, setLocalSearch] = useState("");
  const [clientId, setClientId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sort, setSort] = useState("desc");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const query = (localSearch || search).trim();

  useEffect(() => {
    let active = true;
    getTrades({
      page,
      limit: 20,
      search: query,
      sort,
      clientId: clientId.trim(),
      startDate,
      endDate,
    })
      .then(({ data }) => {
        if (!active) return;
        setTrades(data.data);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setError("");
      })
      .catch(() => {
        if (active) setError("Something went wrong");
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [page, query, sort, clientId, startDate, endDate]);

  const updateFilter = (updater) => {
    setLoading(true);
    setPage(1);
    updater();
  };

  const clearFilters = () => {
    setLoading(true);
    setLocalSearch("");
    setClientId("");
    setStartDate("");
    setEndDate("");
    setSort("desc");
    setPage(1);
  };

  const hasFilters = Boolean(localSearch || clientId || startDate || endDate || sort !== "desc");

  return (
    <section className="page wide">
      <div className="page-heading">
        <div>
          <span className="eyebrow">MARKET ACTIVITY</span>
          <h1>Trades</h1>
          <p>Filter by client and date, or search by stock and trade ID.</p>
        </div>
        <div className="stat-pill"><strong>{total}</strong> total trades</div>
      </div>

      <div className="table-toolbar">
        <input
          type="search"
          value={localSearch}
          onChange={(event) => {
            updateFilter(() => setLocalSearch(event.target.value));
          }}
          placeholder="Search by stock, trade ID, or client ID..."
        />
        <input
          type="text"
          inputMode="numeric"
          value={clientId}
          onChange={(event) => {
            updateFilter(() => setClientId(event.target.value.replace(/[^\d]/g, "")));
          }}
          placeholder="Filter by client ID"
          aria-label="Filter by client ID"
          className="filter-input"
        />
        <input
          type="date"
          value={startDate}
          onChange={(event) => {
            updateFilter(() => setStartDate(event.target.value));
          }}
          aria-label="Start date"
          className="filter-input"
        />
        <input
          type="date"
          value={endDate}
          min={startDate || undefined}
          onChange={(event) => {
            updateFilter(() => setEndDate(event.target.value));
          }}
          aria-label="End date"
          className="filter-input"
        />
        <select
          value={sort}
          onChange={(event) => {
            updateFilter(() => setSort(event.target.value));
          }}
        >
          <option value="desc">Newest first</option>
          <option value="asc">Oldest first</option>
        </select>
        {hasFilters && (
          <button type="button" className="toolbar-clear" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>

      <div className="data-card">
        {loading ? <TableLoader /> : error ? <div className="error-state">{error}</div> : (
          <>
            <div className="table-scroll">
              <table className="wide-table">
                <thead>
                  <tr>
                    <th className="sr-col">Sr No</th>
                    <th>Trade ID</th>
                    <th>Client</th>
                    <th>Stock</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Brokerage</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {trades.map((trade, index) => (
                    <tr key={trade.tradeId}>
                      <td className="sr-col">{(page - 1) * 20 + index + 1}</td>
                      <td><span className="id-badge">#{trade.tradeId}</span></td>
                      <td>{trade.clientId}</td>
                      <td className="primary-cell">{trade.stock}</td>
                      <td>{trade.quantity}</td>
                      <td>{money.format(trade.price || 0)}</td>
                      <td>{money.format(trade.brokerage || 0)}</td>
                      <td>{trade.tradeDate ? new Date(trade.tradeDate).toLocaleDateString("en-IN") : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!trades.length && <div className="empty-state">No trades match your filters.</div>}
            <div className="pagination">
              <span>Page {page} of {totalPages || 1}</span>
              <div>
                <button
                  disabled={page === 1}
                  onClick={() => {
                    setLoading(true);
                    setPage((current) => current - 1);
                  }}
                >
                  Previous
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => {
                    setLoading(true);
                    setPage((current) => current + 1);
                  }}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default Trades;
