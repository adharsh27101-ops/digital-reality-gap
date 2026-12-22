
import React from "react";

import {
  BrainCircuit,
  CreditCard,
  Package,
  Truck,
  Clock,
  AlertTriangle,
  ArrowLeft,
  CheckCircle,
  Search,
  ShieldAlert,
  Lightbulb
} from "lucide-react";

function Investigation({
  selected,
  countdown,
  formatCountdown,
  onBack
}) {
  if (!selected) {
    return (
      <main className="main-content">
        <h2>No transaction selected</h2>
        <button onClick={onBack}>Back to Dashboard</button>
      </main>
    );
  }

  const gaps = selected.gaps || [];
  const hasGaps = gaps.length > 0;

  const rootCause = hasGaps
    ? gaps.map(gap => gap.reason).filter(Boolean).join(" ")
    : "No workflow failure detected. All monitored steps are currently behaving as expected.";

  const impact = hasGaps
    ? "The transaction is not following the expected workflow. This may affect customer trust and the promised service experience."
    : "No customer impact detected because the transaction is following the expected workflow.";

  const recommendation = selected.recommendation ||
    "Continue monitoring this transaction.";

  return (
    <main className="main-content">

      <header className="topbar">
        <div>
          <h3>AI Investigation</h3>
          <p>Detailed transaction reality gap analysis</p>
        </div>
      </header>

      <section className="panel investigation-panel">

        <div className="panel-heading">
          <div>
            <span className="eyebrow">
              TRANSACTION INVESTIGATION
            </span>

            <h2>
              {selected.id} – {selected.status}
            </h2>

            <p>{selected.customer}</p>
          </div>

          <button className="close-btn" onClick={onBack}>
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>
        </div>

        {/* Transaction Status */}

        <h3>Transaction Status</h3>

        <div className="investigation-grid">

          <div>
            <CreditCard size={22} />
            <strong>Payment</strong>
            <span>{selected.payment}</span>
          </div>

          <div>
            <Package size={22} />
            <strong>Inventory</strong>
            <span>{selected.inventory}</span>
          </div>

          <div>
            <Truck size={22} />
            <strong>Delivery</strong>
            <span>{selected.delivery}</span>
          </div>

        </div>

        {/* AI Investigation */}

        <div className="ai-explanation">

          <BrainCircuit size={24} />

          <div>
            <h3>AI-assisted Investigation</h3>

            <p>
              {selected.explanation ||
                "The system has analysed the transaction workflow."}
            </p>
          </div>

        </div>

        {/* Root Cause */}

        <div className="panel">

          <div className="panel-heading">
            <h3>
              <Search size={19} />
              Root Cause Analysis
            </h3>
          </div>

          {hasGaps ? (
            gaps.map((gap, index) => (
              <div className="gap-item" key={index}>
                <strong>{gap.step}</strong>
                <p>{gap.reason || gap.actual}</p>
              </div>
            ))
          ) : (
            <p>No root cause identified because no reality gap exists.</p>
          )}

        </div>

        {/* Expected vs Actual */}

        <div className="panel">

          <div className="panel-heading">
            <h3>
              <ShieldAlert size={19} />
              Expected vs Actual Behaviour
            </h3>
          </div>

          {hasGaps ? (

            gaps.map((gap, index) => (

              <div className="gap-item" key={index}>

                <strong>{gap.step}</strong>

                <p>
                  <CheckCircle
                    color="#22c55e"
                    size={15}
                  />
                  Expected: {gap.expected}
                </p>

                <p>
                  <AlertTriangle
                    color="#ef4444"
                    size={15}
                  />
                  Actual: {gap.actual}
                </p>

              </div>

            ))

          ) : (

            <p>No reality gaps detected.</p>

          )}

        </div>

        {/* Customer Impact */}

        <div className="panel">

          <div className="panel-heading">
            <h3>
              <AlertTriangle size={19} />
              Customer Impact
            </h3>
          </div>

          <p>{impact}</p>

        </div>

        {/* Recommended Action */}

        <div className="panel">

          <div className="panel-heading">
            <h3>
              <Lightbulb size={19} />
              Recommended Action
            </h3>
          </div>

          <p>{recommendation}</p>

        </div>

        {/* Delivery Deadline */}

        {selected.promised_delivery_at && (

          <div className="delivery-countdown">

            <h4>Delivery Deadline</h4>

            <p>
              Promised Delivery:{" "}
              {new Date(
                selected.promised_delivery_at
              ).toLocaleString("en-IN")}
            </p>

            {countdown !== null && (

              countdown > 0 ? (

                <h3>
                  <Clock size={18} />
                  Time Remaining: {formatCountdown(countdown)}
                </h3>

              ) : (

                <h3 style={{ color: "#ff5555" }}>
                  <AlertTriangle size={18} />
                  Delivery Overdue!
                </h3>

              )

            )}

          </div>

        )}

      </section>

    </main>
  );
}

export default Investigation;
