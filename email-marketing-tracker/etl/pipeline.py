"""
ETL Pipeline — Extract, Transform, Load

This standalone script:
1. EXTRACT: Reads CSV files or raw tracking logs
2. TRANSFORM: Cleans, validates, and structures the data
3. LOAD: Inserts processed records into PostgreSQL

Usage:
    python pipeline.py --csv path/to/emails.csv --campaign-id <UUID>
    python pipeline.py --generate-sample
"""

import os
import sys
import csv
import re
import uuid
import argparse
import random
from datetime import datetime, timedelta

# Add parent directory to path so we can import backend modules
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pandas as pd
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Database configuration
DATABASE_URL = os.getenv(
    "DATABASE_URL", "postgresql://postgres:password@localhost:5432/email_tracker"
)


# ─────────────────────────────────────────────
# PHASE 1: EXTRACT
# ─────────────────────────────────────────────

def extract_csv(filepath: str) -> pd.DataFrame:
    """
    Extract data from a CSV file.
    Supports columns: email, name (optional), company (optional)
    """
    print(f"[EXTRACT] Reading CSV: {filepath}")

    if not os.path.exists(filepath):
        print(f"[ERROR] File not found: {filepath}")
        sys.exit(1)

    df = pd.read_csv(filepath)
    print(f"[EXTRACT] Raw records read: {len(df)}")
    print(f"[EXTRACT] Columns found: {list(df.columns)}")
    return df


def extract_tracking_logs(filepath: str) -> pd.DataFrame:
    """
    Extract tracking log data from a CSV file.
    Expected columns: email_log_id, event_type, ip_address, user_agent, timestamp
    """
    print(f"[EXTRACT] Reading tracking logs: {filepath}")

    if not os.path.exists(filepath):
        print(f"[ERROR] File not found: {filepath}")
        sys.exit(1)

    df = pd.read_csv(filepath)
    print(f"[EXTRACT] Raw tracking records: {len(df)}")
    return df


# ─────────────────────────────────────────────
# PHASE 2: TRANSFORM
# ─────────────────────────────────────────────

def validate_email(email: str) -> bool:
    """Validate an email address format using regex."""
    pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
    return bool(re.match(pattern, str(email)))


def transform_email_data(df: pd.DataFrame) -> pd.DataFrame:
    """
    Transform and clean email recipient data:
    1. Strip whitespace from all string columns
    2. Validate email format
    3. Remove duplicates
    4. Drop rows with invalid emails
    5. Add processing metadata
    """
    print("[TRANSFORM] Cleaning email data...")

    # Ensure 'email' column exists
    if "email" not in df.columns:
        print("[ERROR] CSV must contain an 'email' column")
        sys.exit(1)

    # 1. Strip whitespace
    df["email"] = df["email"].astype(str).str.strip().str.lower()

    # 2. Validate emails
    df["is_valid"] = df["email"].apply(validate_email)
    invalid_count = (~df["is_valid"]).sum()
    if invalid_count > 0:
        print(f"[TRANSFORM] Removed {invalid_count} invalid email(s)")
    df = df[df["is_valid"]].drop(columns=["is_valid"])

    # 3. Remove duplicates
    before_dedup = len(df)
    df = df.drop_duplicates(subset=["email"])
    dupes_removed = before_dedup - len(df)
    if dupes_removed > 0:
        print(f"[TRANSFORM] Removed {dupes_removed} duplicate(s)")

    # 4. Add metadata columns
    df["status"] = "pending"
    df["processed_at"] = datetime.utcnow().isoformat()

    print(f"[TRANSFORM] Clean records: {len(df)}")
    return df


def transform_tracking_data(df: pd.DataFrame) -> pd.DataFrame:
    """
    Transform tracking log data:
    1. Validate event types
    2. Parse timestamps
    3. Remove duplicates
    """
    print("[TRANSFORM] Cleaning tracking data...")

    valid_events = {"open", "click", "bounce"}
    df["event_type"] = df["event_type"].astype(str).str.strip().str.lower()
    df = df[df["event_type"].isin(valid_events)]

    # Parse timestamps
    if "timestamp" in df.columns:
        df["created_at"] = pd.to_datetime(df["timestamp"], errors="coerce")
        df = df.dropna(subset=["created_at"])

    df = df.drop_duplicates()
    print(f"[TRANSFORM] Clean tracking records: {len(df)}")
    return df


# ─────────────────────────────────────────────
# PHASE 3: LOAD
# ─────────────────────────────────────────────

def load_emails_to_db(df: pd.DataFrame, campaign_id: str):
    """
    Load cleaned email data into the email_logs table.
    Uses batch insert for performance.
    """
    print(f"[LOAD] Connecting to database...")
    engine = create_engine(DATABASE_URL)
    Session = sessionmaker(bind=engine)
    session = Session()

    try:
        inserted = 0
        batch = []

        for _, row in df.iterrows():
            record = {
                "id": str(uuid.uuid4()),
                "campaign_id": campaign_id,
                "recipient_email": row["email"],
                "status": "pending",
                "created_at": datetime.utcnow(),
            }
            batch.append(record)

            # Batch insert every 500 records
            if len(batch) >= 500:
                session.execute(
                    session.bind.dialect.insert(
                        session.bind.dialect  # fallback to raw SQL below
                    )
                )

        # Use raw SQL for batch insert (more efficient)
        from sqlalchemy import text

        for record in batch:
            session.execute(
                text(
                    """
                    INSERT INTO email_logs (id, campaign_id, recipient_email, status, created_at)
                    VALUES (:id, :campaign_id, :recipient_email, :status, :created_at)
                    ON CONFLICT DO NOTHING
                    """
                ),
                record,
            )
            inserted += 1

        # Update campaign total_recipients
        total = len(df)
        session.execute(
            text(
                "UPDATE campaigns SET total_recipients = :total WHERE id = :cid"
            ),
            {"total": total, "cid": campaign_id},
        )

        session.commit()
        print(f"[LOAD] Successfully inserted {inserted} email records")

    except Exception as e:
        session.rollback()
        print(f"[LOAD ERROR] {e}")
        raise
    finally:
        session.close()


def load_tracking_to_db(df: pd.DataFrame):
    """
    Load cleaned tracking events into the tracking_events table.
    """
    print("[LOAD] Loading tracking events to database...")
    engine = create_engine(DATABASE_URL)
    Session = sessionmaker(bind=engine)
    session = Session()

    try:
        from sqlalchemy import text

        inserted = 0
        for _, row in df.iterrows():
            record = {
                "id": str(uuid.uuid4()),
                "email_log_id": row.get("email_log_id", ""),
                "event_type": row["event_type"],
                "metadata": row.get("metadata", None),
                "ip_address": row.get("ip_address", None),
                "user_agent": row.get("user_agent", None),
                "created_at": row.get("created_at", datetime.utcnow()),
            }
            session.execute(
                text(
                    """
                    INSERT INTO tracking_events (id, email_log_id, event_type, metadata, ip_address, user_agent, created_at)
                    VALUES (:id, :email_log_id, :event_type, :metadata, :ip_address, :user_agent, :created_at)
                    ON CONFLICT DO NOTHING
                    """
                ),
                record,
            )
            inserted += 1

        session.commit()
        print(f"[LOAD] Successfully inserted {inserted} tracking events")

    except Exception as e:
        session.rollback()
        print(f"[LOAD ERROR] {e}")
        raise
    finally:
        session.close()


# ─────────────────────────────────────────────
# SAMPLE DATA GENERATOR
# ─────────────────────────────────────────────

def generate_sample_csv(output_path: str = None):
    """
    Generate a sample CSV file with fake email addresses for testing.
    """
    if output_path is None:
        output_path = os.path.join(os.path.dirname(__file__), "sample_emails.csv")

    first_names = [
        "alice", "bob", "charlie", "diana", "eve", "frank", "grace",
        "henry", "iris", "jack", "kate", "leo", "mia", "noah",
        "olivia", "peter", "quinn", "rachel", "sam", "tina",
        "uma", "victor", "wendy", "xander", "yara", "zach",
    ]
    domains = [
        "gmail.com", "yahoo.com", "outlook.com", "company.com",
        "techcorp.io", "startup.dev", "enterprise.org",
    ]

    emails = set()
    while len(emails) < 100:
        name = random.choice(first_names)
        num = random.randint(1, 999)
        domain = random.choice(domains)
        emails.add(f"{name}{num}@{domain}")

    # Add some intentionally bad data for ETL validation testing
    bad_data = ["not-an-email", "missing@", "@nodomain.com", "", "  spaces@test.com  "]

    with open(output_path, "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["email", "name", "company"])
        for email in sorted(emails):
            name = email.split("@")[0].capitalize()
            company = email.split("@")[1].split(".")[0].capitalize()
            writer.writerow([email, name, company])
        # Add bad rows
        for bad in bad_data:
            writer.writerow([bad, "Test", "TestCo"])

    print(f"[SAMPLE] Generated sample CSV with {len(emails) + len(bad_data)} rows at: {output_path}")
    return output_path


# ─────────────────────────────────────────────
# MAIN ETL ORCHESTRATOR
# ─────────────────────────────────────────────

def run_etl_pipeline(csv_path: str, campaign_id: str):
    """
    Main ETL pipeline execution:
    Extract → Transform → Load
    """
    print("=" * 60)
    print("  EMAIL MARKETING TRACKER — ETL PIPELINE")
    print("=" * 60)
    start_time = datetime.now()

    # Phase 1: Extract
    raw_data = extract_csv(csv_path)

    # Phase 2: Transform
    clean_data = transform_email_data(raw_data)

    # Phase 3: Load
    load_emails_to_db(clean_data, campaign_id)

    elapsed = (datetime.now() - start_time).total_seconds()
    print("=" * 60)
    print(f"  ETL COMPLETE — {len(clean_data)} records processed in {elapsed:.2f}s")
    print("=" * 60)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Email Marketing Tracker ETL Pipeline")
    parser.add_argument("--csv", help="Path to CSV file with email addresses")
    parser.add_argument("--campaign-id", help="Campaign UUID to associate emails with")
    parser.add_argument(
        "--generate-sample",
        action="store_true",
        help="Generate a sample CSV file for testing",
    )
    parser.add_argument("--tracking-csv", help="Path to tracking logs CSV")

    args = parser.parse_args()

    if args.generate_sample:
        generate_sample_csv()
    elif args.csv and args.campaign_id:
        run_etl_pipeline(args.csv, args.campaign_id)
    elif args.tracking_csv:
        raw = extract_tracking_logs(args.tracking_csv)
        clean = transform_tracking_data(raw)
        load_tracking_to_db(clean)
    else:
        print("Usage:")
        print("  python pipeline.py --generate-sample")
        print("  python pipeline.py --csv emails.csv --campaign-id <UUID>")
        print("  python pipeline.py --tracking-csv tracking_logs.csv")
