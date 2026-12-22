
import React from "react";
import { AlertTriangle, ArrowLeft, ArrowUpRight } from "lucide-react";

function RealityGaps({ transactions, onInvestigate, onBack }) {

  const criticalTransactions = transactions.filter(
    t => t.status === "Critical"
  );

  const warningTransactions = transactions.filter(
    t => t.status === "Warning"
  );

  return (
    <main className="main-content">

      <header className="topbar">
        <div>
          <h3>Reality Gaps</h3>
          <p>All detected differences between expected and actual behaviour.</p>
        </div>

        <button className="close-btn" onClick={onBack}>
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
      </header>

      <section className="stats-grid">

        <div className="stat-card">
          <span>Critical Gaps</span>
          <h2>{criticalTransactions.length}</h2>
        </div>

        <div className="stat-card">
          <span>Warnings</span>
          <h2>{warningTransactions.length}</h2>
        </div>

        <div className="stat-card">
          <span>Total Transactions</span>
          <h2>{transactions.length}</h2>
        </div>

      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>
              <AlertTriangle color="#f87171" size={20} />
              Critical Reality Gaps
            </h3>
            <p>Transactions requiring immediate attention</p>
          </div>
        </div>

        {criticalTransactions.length === 0 ? (
          <p>No critical gaps detected.</p>
        ) : (
          criticalTransactions.map(t => (
            <div className="gap-item" key={t.id}>

              <div>
                <strong>{t.id} – {t.customer}</strong>

                <p>
                  Payment: {t.payment} | Inventory: {t.inventory}
                </p>

                <p>Delivery: {t.delivery}</p>

                {t.gaps?.map((gap, index) => (
                  <div key={index}>
                    <p><strong>{gap.step}</strong></p>
                    <p>Expected: {gap.expected}</p>
                    <p>Actual: {gap.actual}</p>
                    <small>{gap.reason}</small>
                  </div>
                ))}
              </div>

              <button
                className="view-btn"
                onClick={() => onInvestigate(t)}
              >
                Investigate <ArrowUpRight size={13} />
              </button>

            </div>
          ))
        )}
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Warnings</h3>
            <p>Transactions requiring further monitoring</p>
          </div>
        </div>

        {warningTransactions.length === 0 ? (
          <p>No warnings detected.</p>
        ) : (
          warningTransactions.map(t => (
            <div className="gap-item" key={t.id}>
              <div>
                <strong>{t.id} – {t.customer}</strong>
                <p>{t.explanation}</p>
              </div>

              <button
                className="view-btn"
                onClick={() => onInvestigate(t)}
              >
                Investigate <ArrowUpRight size={13} />
              </button>
            </div>
          ))
        )}
      </section>

    </main>
  );
}

export default RealityGaps;
