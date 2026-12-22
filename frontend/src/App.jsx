
import { useState, useEffect } from "react";

import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  LayoutDashboard,
  ShoppingCart,
  ShieldCheck,
  BrainCircuit,
  TrendingUp,
  Bell,
  RefreshCw,
  ArrowUpRight,
  Zap
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";

import "./App.css";
import Investigation from "./Investigation";
import RealityGaps from "./RealityGaps";
import Monitoring from "./Monitoring";
import Transactions from "./Transactions";

const API = "http://127.0.0.1:5000";

const chartData = [
  { day: "Mon", gaps: 12 },
  { day: "Tue", gaps: 19 },
  { day: "Wed", gaps: 8 },
  { day: "Thu", gaps: 24 },
  { day: "Fri", gaps: 15 },
  { day: "Sat", gaps: 28 },
  { day: "Sun", gaps: 18 }
];

// SIDEBAR
function Sidebar({
  activePage,
  critical,
  onDashboard,
  onMonitoring,
  onRealityGaps,
  onInvestigation,
  onTransactions
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <ShieldCheck />
        </div>

        <div>
          <h2>RealityGap</h2>
          <span>DETECTOR</span>
        </div>
      </div>

      <p className="menu-label">MAIN MENU</p>

      <div
        className={`nav-item ${activePage === "dashboard" ? "active" : ""}`}
        onClick={onDashboard}
      >
        <LayoutDashboard size={19} />
        Dashboard
      </div>

      <div
        className={`nav-item ${activePage === "monitoring" ? "active" : ""}`}
        onClick={onMonitoring}
      >
        <Activity size={19} />
        Monitoring
      </div>

      <div
        className={`nav-item ${activePage === "realityGaps" ? "active" : ""}`}
        onClick={onRealityGaps}
      >
        <AlertTriangle size={19} />
        Reality Gaps
        <span className="nav-count">{critical}</span>
      </div>

      <div
        className={`nav-item ${activePage === "investigation" ? "active" : ""}`}
        onClick={onInvestigation}
      >
        <BrainCircuit size={19} />
        AI Investigation
      </div>

      <div
        className={`nav-item ${activePage === "transactions" ? "active" : ""}`}
        onClick={onTransactions}
      >
        <ShoppingCart size={19} />
        Transactions
      </div>

      <div className="sidebar-bottom">
        <div className="system-status">
          <span className="online-dot"></span>
          System Monitoring Active
        </div>

        <p>INCEPTRIX 3.0</p>
        <small>Digital Trust Platform</small>
      </div>
    </aside>
  );
}

function App() {
  const [transactions, setTransactions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [page, setPage] = useState("dashboard");

  // FETCH TRANSACTIONS
  async function loadTransactions() {
    try {
      const response = await fetch(`${API}/api/transactions`);

      if (!response.ok) {
        throw new Error("Failed to load transactions");
      }

      const data = await response.json();

      setTransactions(
        Array.isArray(data) ? data : data.transactions || []
      );

    } catch (error) {
      console.error("Backend connection error:", error);
    } finally {
      setLoading(false);
    }
  }

  // AUTO REFRESH
  useEffect(() => {
    loadTransactions();

    const interval = setInterval(loadTransactions, 10000);

    return () => clearInterval(interval);
  }, []);

  // COUNTDOWN
  useEffect(() => {
    if (!selected?.promised_delivery_at) {
      setCountdown(null);
      return;
    }

    const updateCountdown = () => {
      const deadline = new Date(
        selected.promised_delivery_at
      ).getTime();

      setCountdown(deadline - Date.now());
    };

    updateCountdown();

    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [selected]);

  // STATISTICS
  const critical = transactions.filter(
    t => t.status === "Critical"
  ).length;

  const healthy = transactions.filter(
    t => t.status === "Healthy"
  ).length;

  const warnings = transactions.filter(
    t => t.status === "Warning"
  ).length;

  const total = transactions.length;

  const riskAmount = transactions
    .filter(t => t.status === "Critical")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  // SEARCH AND FILTER
  const filteredTransactions = transactions.filter(t => {
    const id = String(t.id || t.transaction_id || "");
    const customer = String(t.customer || "");

    const matchesSearch =
      id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || t.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // CSV EXPORT
  function exportToCSV() {
    if (filteredTransactions.length === 0) {
      alert("No transactions to export!");
      return;
    }

    const headers = [
      "Transaction ID",
      "Customer",
      "Amount",
      "Payment",
      "Order Status",
      "Inventory",
      "Delivery",
      "Status",
      "Explanation",
      "Recommendation"
    ];

    const rows = filteredTransactions.map(t => [
      t.id || t.transaction_id,
      t.customer,
      t.amount,
      t.payment,
      t.order || t.order_status,
      t.inventory,
      t.delivery,
      t.status,
      t.explanation,
      t.recommendation
    ]);

    const csvContent = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "reality-gap-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  // NAVIGATION
  function backToDashboard() {
    setPage("dashboard");
    setSelected(null);
  }

  function openMonitoring() {
    setPage("monitoring");
  }

  function openRealityGaps() {
    setPage("realityGaps");
  }

  function openTransactions() {
    setPage("transactions");
  }

  function openInvestigation(transaction) {
    if (transaction) {
      setSelected(transaction);
      setPage("investigation");
    }
  }

  function goToInvestigation() {
    const transaction =
      transactions.find(t => t.status === "Critical") ||
      transactions[0];

    if (transaction) {
      openInvestigation(transaction);
    } else {
      alert("No transactions available for investigation.");
    }
  }

  // SIMULATE FAILURE
  async function simulateFailure() {
    try {
      const response = await fetch(`${API}/api/simulate`, {
        method: "POST"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Simulation failed");
      }

      await loadTransactions();

      openInvestigation(data.transaction);

    } catch (error) {
      console.error(error);
      alert("Unable to simulate failure.");
    }
  }

  // SIMULATE DELIVERY DELAY
  async function simulateDelay() {
    try {
      const response = await fetch(`${API}/api/simulate-delay`, {
        method: "POST"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Delivery simulation failed");
      }

      await loadTransactions();

      openInvestigation(data.transaction);

    } catch (error) {
      console.error(error);
      alert("Unable to simulate delivery delay.");
    }
  }

  // RESET DEMO
  async function resetDemo() {
    try {
      const response = await fetch(`${API}/api/reset`, {
        method: "POST"
      });

      if (!response.ok) {
        throw new Error("Reset failed");
      }

      setSelected(null);
      setPage("dashboard");

      await loadTransactions();

    } catch (error) {
      console.error(error);
      alert("Unable to reset demo.");
    }
  }

  // COUNTDOWN FORMAT
  function formatCountdown(milliseconds) {
    const totalSeconds = Math.floor(
      Math.abs(milliseconds) / 1000
    );

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${days}d ${hours}h ${minutes}m ${seconds}s`;
  }

  // SHARED SIDEBAR PROPS
  const sidebarProps = {
    critical,
    onDashboard: backToDashboard,
    onMonitoring: openMonitoring,
    onRealityGaps: openRealityGaps,
    onInvestigation: goToInvestigation,
    onTransactions: openTransactions
  };

  // MONITORING PAGE
  if (page === "monitoring") {
    return (
      <div className="app">
        <Sidebar activePage="monitoring" {...sidebarProps} />
        <Monitoring />
      </div>
    );
  }

  // REALITY GAPS PAGE
  if (page === "realityGaps") {
    return (
      <div className="app">
        <Sidebar activePage="realityGaps" {...sidebarProps} />

        <RealityGaps
          transactions={transactions}
          onInvestigate={openInvestigation}
          onBack={backToDashboard}
        />
      </div>
    );
  }

  // AI INVESTIGATION PAGE
  if (page === "investigation") {
    return (
      <div className="app">
        <Sidebar activePage="investigation" {...sidebarProps} />

        <Investigation
          selected={selected}
          countdown={countdown}
          formatCountdown={formatCountdown}
          onBack={backToDashboard}
        />
      </div>
    );
  }

  // TRANSACTIONS PAGE
  if (page === "transactions") {
    return (
      <div className="app">
        <Sidebar activePage="transactions" {...sidebarProps} />

        <Transactions
          transactions={transactions}
          onInvestigate={openInvestigation}
        />
      </div>
    );
  }

  // DASHBOARD
  return (
    <div className="app">
      <Sidebar activePage="dashboard" {...sidebarProps} />

      {loading && (
        <div className="loading-message">
          Connecting to Reality Gap Detection Engine...
        </div>
      )}

      <main className="main-content">

        {/* HEADER */}
        <header className="topbar">
          <div>
            <h3>Dashboard Overview</h3>
            <p>Monitor promises. Detect reality gaps.</p>
          </div>

          <div className="top-actions">
            <button className="icon-btn" aria-label="Notifications">
              <Bell size={19} />
              <span className="notification-dot"></span>
            </button>

            <div className="profile">
              <div className="avatar">A</div>
              <div>
                <strong>Admin</strong>
                <small>Administrator</small>
              </div>
            </div>
          </div>
        </header>

        {/* WELCOME */}
        <section className="welcome">
          <div>
            <span className="eyebrow">
              INTELLIGENT SYSTEM MONITORING
            </span>

            <h1>Digital Reality Gap Detector</h1>

            <p>
              Discover when software promises differ from actual behaviour.
            </p>
          </div>

          <div className="simulation-buttons">
            <button className="simulate-btn" onClick={simulateFailure}>
              <Zap size={17} />
              Simulate Failure
            </button>

            <button className="simulate-btn" onClick={simulateDelay}>
              <Clock size={17} />
              Simulate Delivery Delay
            </button>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <span>Total Transactions</span>
              <ShoppingCart className="stat-icon blue" />
            </div>
            <h2>{total}</h2>
            <small>Monitored transactions</small>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Healthy Transactions</span>
              <CheckCircle className="stat-icon green" />
            </div>
            <h2>{healthy}</h2>
            <small>All required steps completed</small>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Reality Gaps</span>
              <AlertTriangle className="stat-icon red" />
            </div>
            <h2>{critical}</h2>
            <small>Critical failures detected</small>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Warnings</span>
              <Clock className="stat-icon orange" />
            </div>
            <h2>{warnings}</h2>
            <small>Require further monitoring</small>
          </div>
        </section>

        {/* RISK VALUE */}
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Transaction Value at Risk</h3>
              <p>Total value of critical transactions</p>
            </div>
            <AlertTriangle color="#f87171" />
          </div>

          <h2>₹{riskAmount.toLocaleString("en-IN")}</h2>
        </section>

        {/* ANALYTICS */}
        <section className="content-grid">
          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h3>Reality Gap Analytics</h3>
                <p>Detected mismatches over the week</p>
              </div>
              <TrendingUp size={20} />
            </div>

            <div className="chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#293447"
                  />

                  <XAxis dataKey="day" stroke="#8c9bb0" />
                  <YAxis stroke="#8c9bb0" />

                  <Tooltip
                    contentStyle={{
                      background: "#172235",
                      border: "1px solid #344258",
                      borderRadius: "10px"
                    }}
                  />

                  <Bar
                    dataKey="gaps"
                    fill="#818cf8"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* PROMISE FULFILMENT */}
          <div className="panel score-panel">
            <h3>Promise Fulfilment</h3>
            <p>Current transaction health</p>

            <div
              className="score-circle"
              style={{
                "--score": `${total ? (healthy / total) * 100 : 0}%`
              }}
            >
              <div>
                <strong>
                  {total
                    ? Math.round((healthy / total) * 100)
                    : 0}%
                </strong>
                <small>Fulfilled</small>
              </div>
            </div>

            <div className="score-legend">
              <span>
                <i className="green-dot"></i>
                Healthy ({healthy})
              </span>

              <span>
                <i className="red-dot"></i>
                Critical ({critical})
              </span>

              <span>
                <i className="orange-dot"></i>
                Warning ({warnings})
              </span>
            </div>
          </div>
        </section>

        {/* SEARCH AND EXPORT */}
        <div className="transaction-filters">
          <button className="export-btn" onClick={exportToCSV}>
            Export CSV
          </button>

          <input
            type="text"
            placeholder="Search transaction ID or customer..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="All">All Transactions</option>
            <option value="Critical">Critical</option>
            <option value="Warning">Warning</option>
            <option value="Healthy">Healthy</option>
          </select>
        </div>

        {/* RECENT TRANSACTIONS */}
        <section className="panel transactions-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Transactions</h3>
              <p>Expected vs actual behaviour monitoring</p>
            </div>

            <button className="reset-btn" onClick={resetDemo}>
              <RefreshCw size={15} />
              Reset Demo
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Inventory</th>
                  <th>Delivery</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map(t => (
                  <tr key={t.id || t.transaction_id}>
                    <td className="transaction-id">
                      {t.id || t.transaction_id}
                    </td>

                    <td>{t.customer}</td>

                    <td>
                      ₹{Number(t.amount || 0).toLocaleString("en-IN")}
                    </td>

                    <td>{t.payment}</td>
                    <td>{t.inventory}</td>
                    <td>{t.delivery}</td>

                    <td>
                      <span
                        className={`status ${(t.status || "Healthy").toLowerCase()}`}
                      >
                        {t.status || "Healthy"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="view-btn"
                        onClick={() => openInvestigation(t)}
                      >
                        View
                        <ArrowUpRight size={13} />
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan="8">
                      No matching transactions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer>
          Digital Reality Gap Detector · INCEPTRIX 3.0 · Prototype
        </footer>
      </main>
    </div>
  );
}

export default App;
