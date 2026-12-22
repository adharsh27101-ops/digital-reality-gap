
import sqlite3
from datetime import datetime, timedelta

DATABASE = "reality_gap.db"


def get_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():

    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            transaction_id TEXT UNIQUE NOT NULL,
            customer TEXT NOT NULL,
            amount REAL NOT NULL,
            payment TEXT NOT NULL,
            order_status TEXT NOT NULL,
            inventory TEXT NOT NULL,
            delivery TEXT NOT NULL,
            created_at TEXT NOT NULL,
            promised_delivery_at TEXT
        )
    """)

    # Update an existing database if the deadline column is missing
    columns = [
        row["name"]
        for row in connection.execute(
            "PRAGMA table_info(transactions)"
        ).fetchall()
    ]

    if "promised_delivery_at" not in columns:
        connection.execute("""
            ALTER TABLE transactions
            ADD COLUMN promised_delivery_at TEXT
        """)

    # Give existing transactions a delivery promise
    connection.execute("""
        UPDATE transactions
        SET promised_delivery_at = datetime('now', '+3 days')
        WHERE promised_delivery_at IS NULL
    """)

    count = connection.execute(
        "SELECT COUNT(*) FROM transactions"
    ).fetchone()[0]

    if count == 0:

        seed_data = [
            ("TXN-1001", "Rahul Sharma", 5000, "Success", "Success", "Failed", "Blocked"),
            ("TXN-1002", "Priya Kumar", 2500, "Success", "Success", "Reserved", "Started"),
            ("TXN-1003", "Arun Kumar", 3200, "Success", "Success", "Reserved", "Delayed"),
            ("TXN-1004", "Sneha Raj", 1800, "Failed", "Pending", "Pending", "Blocked"),
            ("TXN-1005", "Vikram Singh", 4200, "Success", "Success", "Reserved", "Started")
        ]

        now = datetime.now().isoformat(timespec="seconds")
        deadline = (
            datetime.now() + timedelta(days=3)
        ).isoformat(timespec="seconds")

        connection.executemany("""
            INSERT INTO transactions (
                transaction_id,
                customer,
                amount,
                payment,
                order_status,
                inventory,
                delivery,
                created_at,
                promised_delivery_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, [
            (*item, now, deadline)
            for item in seed_data
        ])

    connection.commit()
    connection.close()


def add_transaction(transaction):

    connection = get_connection()

    deadline = transaction.get(
        "promised_delivery_at",
        (datetime.now() + timedelta(days=3)).isoformat(timespec="seconds")
    )

    connection.execute("""
        INSERT INTO transactions (
            transaction_id,
            customer,
            amount,
            payment,
            order_status,
            inventory,
            delivery,
            created_at,
            promised_delivery_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        transaction["id"],
        transaction["customer"],
        transaction["amount"],
        transaction["payment"],
        transaction["order"],
        transaction["inventory"],
        transaction["delivery"],
        datetime.now().isoformat(timespec="seconds"),
        deadline
    ))

    connection.commit()
    connection.close()


def get_transactions():

    connection = get_connection()

    rows = connection.execute("""
        SELECT * FROM transactions
        ORDER BY id DESC
    """).fetchall()

    connection.close()

    return [dict(row) for row in rows]


def reset_database():

    connection = get_connection()

    connection.execute("DELETE FROM transactions")
    connection.execute(
        "DELETE FROM sqlite_sequence WHERE name='transactions'"
    )

    connection.commit()
    connection.close()

    initialize_database()
