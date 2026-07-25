function DashboardFilters({ filters, options, onChange }) {
  return (
    <div className="dash-filters">
      <label>
        <span>From</span>
        <input
          type="date"
          value={filters.startDate}
          onChange={(event) => onChange({ startDate: event.target.value })}
        />
      </label>
      <label>
        <span>To</span>
        <input
          type="date"
          value={filters.endDate}
          onChange={(event) => onChange({ endDate: event.target.value })}
        />
      </label>
      <label>
        <span>Granularity</span>
        <select
          value={filters.granularity}
          onChange={(event) => onChange({ granularity: event.target.value })}
        >
          <option value="day">Day</option>
          <option value="week">Week</option>
          <option value="month">Month</option>
        </select>
      </label>
      <label>
        <span>Employee / RM</span>
        <select
          value={filters.employeeId}
          onChange={(event) => onChange({ employeeId: event.target.value })}
        >
          <option value="">All employees</option>
          {(options.employees || []).map((employee) => (
            <option key={employee.employeeId} value={employee.employeeId}>
              {employee.name} ({employee.employeeId})
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>Client Segment</span>
        <select
          value={filters.segment}
          onChange={(event) => onChange({ segment: event.target.value })}
        >
          <option value="">All segments</option>
          {(options.segments || []).map((segment) => (
            <option key={segment} value={segment}>{segment}</option>
          ))}
        </select>
      </label>
      <label>
        <span>Product Type</span>
        <select
          value={filters.productType}
          onChange={(event) => onChange({ productType: event.target.value })}
        >
          <option value="">All products</option>
          {(options.products || []).map((product) => (
            <option key={product} value={product}>{product}</option>
          ))}
        </select>
      </label>
      <label>
        <span>Data Source</span>
        <select
          value={filters.source}
          onChange={(event) => onChange({ source: event.target.value })}
        >
          <option value="">All sources</option>
          {(options.sources || []).map((source) => (
            <option key={source} value={source}>{source}</option>
          ))}
        </select>
      </label>
    </div>
  );
}

export default DashboardFilters;
