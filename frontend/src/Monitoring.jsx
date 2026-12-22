
import React, { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:5000";

function Monitoring() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchTransactions = async () => {
    try {
      const response = await fetch(`${API_URL}/api/transactions`);

      if (!response.ok) {
        throw new Error("Unable to fetch transactions");
      }

      const data = await response.json();
      setTransactions(Array.isArray(data) ? data : data.transactions || []);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Monitoring error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();

    const interval = setInterval(fetchTransactions, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatus = (transaction) => {
    const delivery = transaction.delivery;
    const payment = transaction.payment;
    const inventory = transaction.inventory;

    if (payment !== "Success") return "Critical";
    if (inventory !== "Reserved") return "Critical";
    if (delivery === "Delayed" || delivery === "Failed") return "Critical";

    return "Operational";
  };

  const criticalCount = transactions.filter(
    (t) => getStatus(t) === "Critical"
  ).length;

  const operationalCount = transactions.length - criticalCount;

  const cardStyle = {
    background: "#151d2e",
    border: "1px solid #26334b",
    borderRadius: "12px",
    padding: "22px",
    color: "#fff",
  };

  return (
    <div style={{ padding: "28px", color: "#fff" }}>
      <h1>System Monitoring</h1>
      <p style={{ color: "#9ca3af" }}>
        Live monitoring of transaction activity and system health.
      </p>

      <div
        style={{
          display: "flex",
          gap: "18px",
          flexWrap: "wrap",
          margin: "25px 0",
        }}
      >
        <div style={{ ...cardStyle, flex: 1, minWidth: "150px" }}>
          <p>Total Transactions</p>
          <h2>{transactions.length}</h2>
        </div>

        <div style={{ ...cardStyle, flex: 1, minWidth: "150px" }}>
          <p>Operational</p>
          <h2 style={{ color: "#22c55e" }}>{operationalCount}</h2>
        </div>

        <div style={{ ...cardStyle, flex: 1, minWidth: "150px" }}>
          <p>Critical Transactions</p>
          <h2 style={{ color: "#ef4444" }}>{criticalCount}</h2>
        </div>
      </div>

      <div style={cardStyle}>
        <h2>Live Transaction Monitoring</h2>

        <p style={{ color: "#9ca3af" }}>
          {lastUpdated
            ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
            : "Waiting for data..."}
          {" | "}Auto-refresh: 5 seconds
        </p>

        {loading ? (
          <p>Loading transactions...</p>
        ) : transactions.length === 0 ? (
          <p>No transactions available.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                textAlign: "left",
              }}
            >
              <thead>
                <tr style={{ color: "#9ca3af" }}>
                  <th style={{ padding: "14px" }}>Transaction</th>
                  <th style={{ padding: "14px" }}>Payment</th>
                  <th style={{ padding: "14px" }}>Inventory</th>
                  <th style={{ padding: "14px" }}>Delivery</th>
                  <th style={{ padding: "14px" }}>System Status</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((t) => {
                  const status = t.status || getStatus(t);

                  return (
                    <tr
                      key={t.id || t.transaction_id}
                      style={{ borderTop: "1px solid #26334b" }}
                    >
                      <td style={{ padding: "14px" }}>
                        {t.transaction_id || t.id || t.txn_id || "N/A"}
                      </td>
                      <td style={{ padding: "14px" }}>{t.payment}</td>
                      <td style={{ padding: "14px" }}>{t.inventory}</td>
                      <td style={{ padding: "14px" }}>{t.delivery}</td>
                      <td style={{ padding: "14px" }}>
                        <span
                          style={{
                            color:
                              status === "Critical"
                                ? "#ef4444"
                                : "#22c55e",
                            fontWeight: "bold",
                          }}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Monitoring;
