
import os
import json
from pathlib import Path
from datetime import datetime, timedelta

from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from openai import OpenAI

from database import (
    initialize_database,
    get_transactions,
    add_transaction,
    reset_database
)

# --------------------------------------------------
# OPENAI CONFIGURATION
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent
ENV_FILE = BASE_DIR / ".env"

load_dotenv(dotenv_path=ENV_FILE, override=True)

API_KEY = os.getenv("OPENAI_API_KEY")
MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

ai_client = OpenAI(api_key=API_KEY) if API_KEY else None

# --------------------------------------------------
# FLASK CONFIGURATION
# --------------------------------------------------

app = Flask(__name__)
CORS(app)

EXPECTED_WORKFLOW = {
    "payment": "Success",
    "order": "Success",
    "inventory": "Reserved",
    "delivery": "Started"
}


# --------------------------------------------------
# REALITY GAP DETECTION
# --------------------------------------------------

def detect_reality_gap(transaction):

    gaps = []

    checks = [
        ("payment", "Payment"),
        ("order_status", "Order"),
        ("inventory", "Inventory"),
        ("delivery", "Delivery")
    ]

    for field, label in checks:

        expected = (
            EXPECTED_WORKFLOW["order"]
            if field == "order_status"
            else EXPECTED_WORKFLOW[field]
        )

        actual = transaction[field]

        if actual != expected:
            gaps.append({
                "step": label,
                "expected": expected,
                "actual": actual,
                "reason": f"{label} did not reach its expected state."
            })

    # Delivery deadline check
    deadline = transaction.get("promised_delivery_at")

    if deadline:
        promised_time = datetime.fromisoformat(deadline)
        current_time = datetime.now()

        if (
            current_time > promised_time
            and transaction["delivery"] != "Delivered"
        ):
            gaps.append({
                "step": "Delivery Deadline",
                "expected": "Delivered before deadline",
                "actual": transaction["delivery"],
                "reason": "Delivery deadline has passed without delivery."
            })

    # Severity calculation
    if any(
        gap["step"] in [
            "Payment",
            "Inventory",
            "Delivery Deadline"
        ]
        for gap in gaps
    ):
        severity = "Critical"

    elif gaps:
        severity = "Warning"

    else:
        severity = "Healthy"

    # Explanation
    if not gaps:
        explanation = "All workflow steps completed successfully."
        recommendation = "No immediate action required."

    else:
        failed_steps = ", ".join(
            gap["step"] for gap in gaps
        )

        explanation = (
            f"Reality gap detected in {failed_steps}. "
            "The actual behaviour differs from the expected behaviour."
        )

        recommendation = (
            "Investigate the affected workflow steps and verify "
            "the transaction records before proceeding."
        )

    return {
        "id": transaction["transaction_id"],
        "customer": transaction["customer"],
        "amount": transaction["amount"],
        "payment": transaction["payment"],
        "order": transaction["order_status"],
        "inventory": transaction["inventory"],
        "delivery": transaction["delivery"],
        "created_at": transaction["created_at"],
        "promised_delivery_at": transaction.get("promised_delivery_at"),
        "gaps": gaps,
        "severity": severity,
        "status": severity,
        "explanation": explanation,
        "recommendation": recommendation,
        "expected_workflow": EXPECTED_WORKFLOW
    }


# --------------------------------------------------
# AI INVESTIGATION FUNCTION
# --------------------------------------------------

def generate_ai_investigation(transaction):

    if not ai_client:
        raise ValueError("OPENAI_API_KEY is not configured.")

    prompt_data = {
        "transaction_id": transaction.get("id"),
        "customer": transaction.get("customer"),
        "amount": transaction.get("amount"),
        "payment": transaction.get("payment"),
        "order": transaction.get("order"),
        "inventory": transaction.get("inventory"),
        "delivery": transaction.get("delivery"),
        "severity": transaction.get("severity"),
        "gaps": transaction.get("gaps"),
        "promised_delivery_at": transaction.get("promised_delivery_at")
    }

    response = ai_client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": """
You are an expert software workflow failure investigator.

Analyse the supplied transaction data.

Identify the most likely root cause using only the available evidence.
Do not invent events or claim certainty when data is insufficient.
Clearly distinguish observed facts from possible causes.

Return a JSON object with exactly these fields:

{
    "root_cause": "Most likely root cause",
    "explanation": "Detailed explanation",
    "customer_impact": "Effect on the customer",
    "recommended_action": "Specific action to resolve the issue",
    "risk_level": "Critical, Warning, or Healthy"
}

Use simple, professional language.
"""
            },
            {
                "role": "user",
                "content": json.dumps(prompt_data)
            }
        ],
        response_format={"type": "json_object"}
    )

    content = response.choices[0].message.content

    if not content:
        raise ValueError("AI returned an empty response.")

    result = json.loads(content)

    required_fields = [
        "root_cause",
        "explanation",
        "customer_impact",
        "recommended_action",
        "risk_level"
    ]

    for field in required_fields:
        if (
            not isinstance(result.get(field), str)
            or not result[field].strip()
        ):
            raise ValueError(f"AI response is missing valid field: {field}")

    if result["risk_level"] not in [
        "Critical", "Warning", "Healthy"
    ]:
        result["risk_level"] = transaction["severity"]

    return result


# --------------------------------------------------
# HEALTH API
# --------------------------------------------------

@app.route("/api/health", methods=["GET"])
def health():

    return jsonify({
        "status": "running",
        "message": "Reality Gap Detection Engine is active",
        "ai_configured": ai_client is not None
    })


# --------------------------------------------------
# GET ALL TRANSACTIONS
# --------------------------------------------------

@app.route("/api/transactions", methods=["GET"])
def transactions_api():

    records = get_transactions()

    analyzed = [
        detect_reality_gap(record)
        for record in records
    ]

    summary = {
        "total": len(analyzed),
        "healthy": sum(
            t["severity"] == "Healthy" for t in analyzed
        ),
        "critical": sum(
            t["severity"] == "Critical" for t in analyzed
        ),
        "warnings": sum(
            t["severity"] == "Warning" for t in analyzed
        ),
        "transaction_value_at_risk": sum(
            t["amount"] for t in analyzed
            if t["severity"] == "Critical"
        )
    }

    return jsonify({
        "transactions": analyzed,
        "summary": summary
    })


# --------------------------------------------------
# AI INVESTIGATION API
# --------------------------------------------------

@app.route("/api/investigate/<transaction_id>", methods=["GET"])
def investigate_transaction(transaction_id):

    records = get_transactions()

    selected = next(
        (
            record for record in records
            if record["transaction_id"] == transaction_id
        ),
        None
    )

    if not selected:
        return jsonify({
            "error": "Transaction not found."
        }), 404

    analyzed = detect_reality_gap(selected)

    try:
        ai_result = generate_ai_investigation(analyzed)

        return jsonify({
            "transaction": analyzed,
            "investigation": ai_result,
            "ai_powered": True
        })

    except Exception as error:

        app.logger.exception("AI investigation failed")

        return jsonify({
            "error": "AI investigation could not be completed.",
            "details": str(error)
        }), 502


# --------------------------------------------------
# SIMULATE INVENTORY FAILURE
# --------------------------------------------------

@app.route("/api/simulate", methods=["POST"])
def simulate_failure():

    records = get_transactions()
    next_number = 1001 + len(records)

    new_transaction = {
        "id": f"TXN-{next_number}",
        "customer": "Demo Customer",
        "amount": 5000,
        "payment": "Success",
        "order": "Success",
        "inventory": "Failed",
        "delivery": "Blocked"
    }

    add_transaction(new_transaction)

    saved = get_transactions()[0]
    analyzed = detect_reality_gap(saved)

    return jsonify({
        "message": "Failure detected and saved",
        "transaction": analyzed
    }), 201


# --------------------------------------------------
# SIMULATE DELAYED DELIVERY
# --------------------------------------------------

@app.route("/api/simulate-delay", methods=["POST"])
def simulate_delay():

    records = get_transactions()
    next_number = 1001 + len(records)

    past_deadline = (
        datetime.now() - timedelta(hours=2)
    ).isoformat(timespec="seconds")

    delayed_transaction = {
        "id": f"TXN-{next_number}",
        "customer": "Delayed Delivery Customer",
        "amount": 7500,
        "payment": "Success",
        "order": "Success",
        "inventory": "Reserved",
        "delivery": "Started",
        "promised_delivery_at": past_deadline
    }

    add_transaction(delayed_transaction)

    saved = get_transactions()[0]
    analyzed = detect_reality_gap(saved)

    return jsonify({
        "message": "Delivery deadline violation detected",
        "transaction": analyzed
    }), 201


# --------------------------------------------------
# RESET DATABASE
# --------------------------------------------------

@app.route("/api/reset", methods=["POST"])
def reset_api():

    reset_database()

    return jsonify({
        "message": "Database reset successfully"
    })


# --------------------------------------------------
# INITIALIZE DATABASE AND START SERVER
# --------------------------------------------------

initialize_database()

if __name__ == "__main__":
    app.run(debug=True, port=5000)
