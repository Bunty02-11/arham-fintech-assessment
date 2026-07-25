import { useEffect, useMemo, useState } from "react";
import { getMappedClients } from "../api/api";
import TableLoader from "../components/TableLoader";

function MyClients({ search = "" }) {
  const [employeeId, setEmployeeId] = useState("1001");
  const [requestedId, setRequestedId] = useState("1001");
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getMappedClients(requestedId)
      .then(({ data }) => active && setClients(data))
      .catch(() => {
        if (active) {
          setClients([]);
          setError("Something went wrong");
        }
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [requestedId]);

  const visibleClients = useMemo(() => {
    const query = search.toLowerCase().trim();
    if (!query) return clients;
    return clients.filter((client) =>
      [client.clientId, client.name].some((value) =>
        String(value ?? "").toLowerCase().includes(query),
      ),
    );
  }, [clients, search]);

  const submitEmployee = (event) => {
    event.preventDefault();
    const value = employeeId.trim();
    if (value && value !== requestedId) {
      setLoading(true);
      setError("");
      setRequestedId(value);
    }
  };

  return (
    <section className="page wide">
      <div className="page-heading">
        <div><span className="eyebrow">RELATIONSHIP MANAGEMENT</span><h1>My Clients</h1><p>Find clients mapped to a specific employee.</p></div>
      </div>
      <form className="employee-filter" onSubmit={submitEmployee}>
        <label htmlFor="employee-id">Employee ID</label>
        <div>
          <input id="employee-id" value={employeeId} onChange={(event) => setEmployeeId(event.target.value)} placeholder="e.g. 1001" />
          <button type="submit">View clients</button>
        </div>
      </form>
      <div className="data-card">
        <div className="card-title"><div><h2>Mapped clients</h2><p>Employee ID: {requestedId}</p></div><span>{clients.length} clients</span></div>
        {loading ? <TableLoader /> : error ? <div className="error-state">{error}</div> : (
          <>
            <div className="table-scroll">
              <table className="wide-table">
                <thead>
                  <tr>
                    <th className="sr-col">Sr No</th>
                    <th>Client ID</th>
                    <th>Client Name</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleClients.map((client, index) => (
                    <tr key={client.clientId}>
                      <td className="sr-col">{index + 1}</td>
                      <td><span className="id-badge">#{client.clientId}</span></td>
                      <td className="primary-cell">{client.name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!visibleClients.length && <div className="empty-state">No mapped clients found.</div>}
          </>
        )}
      </div>
    </section>
  );
}

export default MyClients;
