import { useEffect, useState } from "react";
import { getIncentives } from "../api/api";
import TableLoader from "../components/TableLoader";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

function Incentives({ search = "" }) {
  const [incentives, setIncentives] = useState([]);
  const [localSearch, setLocalSearch] = useState("");
  const [sort, setSort] = useState("asc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const query = (localSearch || search).trim();

  useEffect(() => {
    let active = true;
    getIncentives({ search: query, sort })
      .then(({ data }) => {
        if (!active) return;
        setIncentives(data);
        setError("");
      })
      .catch(() => {
        if (active) setError("Something went wrong");
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [query, sort]);

  const total = incentives.reduce((sum, item) => sum + Number(item.incentive || 0), 0);

  return (
    <section className="page wide">
      <div className="page-heading">
        <div>
          <span className="eyebrow">PERFORMANCE</span>
          <h1>Incentives</h1>
          <p>Search and sort employee incentive payouts.</p>
        </div>
        <div className="stat-pill"><strong>{money.format(total)}</strong> total payout</div>
      </div>

      <div className="table-toolbar">
        <input
          type="search"
          value={localSearch}
          onChange={(event) => {
            setLoading(true);
            setLocalSearch(event.target.value);
          }}
          placeholder="Search by employee name or ID..."
        />
        <select
          value={sort}
          onChange={(event) => {
            setLoading(true);
            setSort(event.target.value);
          }}
        >
          <option value="asc">Name A → Z</option>
          <option value="desc">Name Z → A</option>
        </select>
      </div>

      <div className="data-card">
        {loading ? <TableLoader /> : error ? <div className="error-state">{error}</div> : (
          <>
            <div className="table-scroll">
              <table className="wide-table">
                <thead>
                  <tr>
                    <th className="sr-col">Sr No</th>
                    <th>Employee</th>
                    <th>Name</th>
                    <th>Clients</th>
                    <th>Trades</th>
                    <th>Brokerage</th>
                    <th>Incentive</th>
                  </tr>
                </thead>
                <tbody>
                  {incentives.map((item, index) => (
                    <tr key={item.employeeId}>
                      <td className="sr-col">{index + 1}</td>
                      <td><span className="id-badge">EMP{item.employeeId}</span></td>
                      <td className="primary-cell">{item.employeeName}</td>
                      <td>{item.totalClients}</td>
                      <td>{item.totalTrades}</td>
                      <td>{money.format(item.brokerage || 0)}</td>
                      <td><span className="money-positive">{money.format(item.incentive || 0)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!incentives.length && <div className="empty-state">No incentives match your search.</div>}
          </>
        )}
      </div>
    </section>
  );
}

export default Incentives;
