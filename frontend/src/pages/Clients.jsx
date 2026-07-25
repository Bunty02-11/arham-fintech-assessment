import { useEffect, useState } from "react";
import { getClients } from "../api/api";
import TableLoader from "../components/TableLoader";

function Clients({ search = "" }) {
  const [clients, setClients] = useState([]);
  const [localSearch, setLocalSearch] = useState("");
  const [sort, setSort] = useState("asc");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const query = (localSearch || search).trim();

  useEffect(() => {
    let active = true;
    getClients({ page, limit: 10, search: query, sort })
      .then(({ data }) => {
        if (!active) return;
        setClients(data.data);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setError("");
      })
      .catch(() => {
        if (active) setError("Something went wrong");
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [page, query, sort]);

  return (
    <section className="page wide">
      <div className="page-heading">
        <div>
          <span className="eyebrow">CUSTOMER MANAGEMENT</span>
          <h1>Clients</h1>
          <p>Search by name, PAN, email, or phone.</p>
        </div>
        <div className="stat-pill"><strong>{total}</strong> total clients</div>
      </div>

      <div className="table-toolbar">
        <input
          type="search"
          value={localSearch}
          onChange={(event) => {
            setLoading(true);
            setLocalSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search by name, PAN, email, or phone..."
        />
        <select
          value={sort}
          onChange={(event) => {
            setLoading(true);
            setSort(event.target.value);
            setPage(1);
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
                    <th>Client ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>City</th>
                    <th>PAN</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((client, index) => (
                    <tr key={client.clientId}>
                      <td className="sr-col">{(page - 1) * 10 + index + 1}</td>
                      <td><span className="id-badge">#{client.clientId}</span></td>
                      <td className="primary-cell">{client.name}</td>
                      <td>{client.email || "—"}</td>
                      <td>{client.phone || "—"}</td>
                      <td>{client.city || "—"}</td>
                      <td>{client.pan || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!clients.length && <div className="empty-state">No clients match your search.</div>}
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

export default Clients;
