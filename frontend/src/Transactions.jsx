
import React, { useState } from "react";

function Transactions({ transactions = [], onInvestigate }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filtered = transactions.filter((t) => {
    const id = String(t.id || t.transaction_id || "");
    const customer = String(t.customer || "");
    const status = String(t.status || "Healthy");

    return (
      (id.toLowerCase().includes(search.toLowerCase()) ||
        customer.toLowerCase().includes(search.toLowerCase())) &&
      (filter === "All" || status === filter)
    );
  });

  const cellStyle = {
    padding: "14px",
    borderBottom: "1px solid #26334b",
    textAlign: "left",
    whiteSpace: "nowrap"
  };

  const statusColor = (status) => {
    if (status === "Critical") return "#ef4444";
    if (status === "Warning") return "#f59e0b";
    return "#22c55e";
  };

  return (
    <main className="main-content" style={{ padding: "28px", minWidth: 0 }}>
      <h1>Transactions</h1>

      <p style={{ color: "#9ca3af" }}>
        View and investigate all monitored transactions.
      </p>

      <div
        style={{
          display: "flex",
          gap: "15px",
          flexWrap: "wrap",
          margin: "25px 0"
        }}
      >
        <div style={cardStyle}>
          <p>Total Transactions</p>
          <h2>{transactions.length}</h2>
        </div>

        <div style={cardStyle}>
          <p>Critical</p>
          <h2 style={{ color: "#ef4444" }}>
            {transactions.filter(t => t.status === "Critical").length}
          </h2>
        </div>

        <div style={cardStyle}>
          <p>Healthy</p>
          <h2 style={{ color: "#22c55e" }}>
            {transactions.filter(t => t.status === "Healthy").length}
          </h2>
        </div>
      </div>

      <section style={cardStyle}>
        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "20px"
          }}
        >
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search transaction ID or customer..."
            style={inputStyle}
          />

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            style={inputStyle}
          >
            <option value="All">All Statuses</option>
            <option value="Critical">Critical</option>
            <option value="Warning">Warning</option>
            <option value="Healthy">Healthy</option>
          </select>
        </div>

        <p style={{ color: "#9ca3af" }}>
          Showing {filtered.length} of {transactions.length} transactions
        </p>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ color: "#9ca3af" }}>
                {[
                  "Transaction ID",
                  "Customer",
                  "Amount",
                  "Payment",
                  "Order",
                  "Inventory",
                  "Delivery",
                  "Status",
                  "Action"
                ].map(label => (
                  <th key={label} style={cellStyle}>{label}</th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filtered.map((t, index) => {
                const id = t.id || t.transaction_id || `Transaction ${index + 1}`;
                const status = t.status || "Healthy";

                return (
                  <tr key={id}>
                    <td style={cellStyle}>{id}</td>
                    <td style={cellStyle}>{t.customer || "—"}</td>
                    <td style={cellStyle}>
                      ₹{Number(t.amount || 0).toLocaleString("en-IN")}
                    </td>
                    <td style={cellStyle}>{t.payment || "—"}</td>
                    <td style={cellStyle}>{t.order || t.order_status || "—"}</td>
                    <td style={cellStyle}>{t.inventory || "—"}</td>
                    <td style={cellStyle}>{t.delivery || "—"}</td>

                    <td style={cellStyle}>
                      <strong style={{ color: statusColor(status) }}>
                        {status}
                      </strong>
                    </td>

                    <td style={cellStyle}>
                      <button
                        onClick={() => onInvestigate(t)}
                        style={{
                          padding: "9px 12px",
                          background: "#4f46e5",
                          color: "white",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer"
                        }}
                      >
                        Investigate
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan="9" style={cellStyle}>
                    No matching transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

const cardStyle = {
  background: "#151d2e",
  border: "1px solid #26334b",
  borderRadius: "12px",
  padding: "20px",
  color: "#fff",
  flex: 1,
  minWidth: "150px"
};

const inputStyle = {
  padding: "12px",
  background: "#0f1728",
  color: "#fff",
  border: "1px solid #344258",
  borderRadius: "8px"
};

export default Transactions;
