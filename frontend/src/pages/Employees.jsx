import { useEffect, useState } from "react";
import { getEmployees } from "../api/api";
import TableLoader from "../components/TableLoader";

function Employees({ search = "" }) {
  const [employees, setEmployees] = useState([]);
  const [localSearch, setLocalSearch] = useState("");
  const [sort, setSort] = useState("asc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const query = (localSearch || search).trim();

  useEffect(() => {
    let active = true;
    getEmployees({ search: query, sort })
      .then(({ data }) => {
        if (!active) return;
        setEmployees(data);
        setError("");
      })
      .catch(() => {
        if (active) setError("Something went wrong");
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [query, sort]);

  return (
    <section className="page wide">
      <div className="page-heading">
        <div>
          <span className="eyebrow">TEAM DIRECTORY</span>
          <h1>Employees</h1>
          <p>Search and sort your internal team directory.</p>
        </div>
        <div className="stat-pill"><strong>{employees.length}</strong> employees</div>
      </div>

      <div className="table-toolbar">
        <input
          type="search"
          value={localSearch}
          onChange={(event) => {
            setLoading(true);
            setLocalSearch(event.target.value);
          }}
          placeholder="Search by name, email, or designation..."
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
                    <th>Employee ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Designation</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee, index) => (
                    <tr key={employee.employeeId}>
                      <td className="sr-col">{index + 1}</td>
                      <td><span className="id-badge">EMP{employee.employeeId}</span></td>
                      <td className="primary-cell">{employee.name}</td>
                      <td>{employee.email || "—"}</td>
                      <td><span className="role-badge">{employee.designation || "Employee"}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!employees.length && <div className="empty-state">No employees match your search.</div>}
          </>
        )}
      </div>
    </section>
  );
}

export default Employees;
