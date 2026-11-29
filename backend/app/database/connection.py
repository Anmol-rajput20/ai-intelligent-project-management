
import os
from pathlib import Path

from dotenv import load_dotenv
from pymongo import MongoClient

# Load environment variables from backend/.env
env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=env_path)

# Read MongoDB connection URL
MONGODB_URL = os.getenv("MONGODB_URL")

# Create MongoDB client
client = (
    MongoClient(MONGODB_URL, serverSelectionTimeoutMS=5000)
    if MONGODB_URL
    else None
)

# Select our project database
db = (
    client["intelligent_project_management"]
    if client is not None
    else None
)


def check_database_connection():
    """Check whether MongoDB Atlas is reachable."""
    if client is None:
        raise RuntimeError("MONGODB_URL is missing from the .env file")

    client.admin.command("ping")
    return True


def initialize_collections():
    """Create application collections and useful indexes."""

    if db is None:
        raise RuntimeError("MongoDB database is not configured")

    collections = [
        "users",
        "projects",
        "tasks",
        "requirements",
        "change_requests",
        "risk_predictions"
    ]

    existing = db.list_collection_names()

    for collection in collections:
        if collection not in existing:
            db.create_collection(collection)

    # Prevent duplicate accounts
    db.users.create_index("email", unique=True)

    # Improve project-related queries
    db.projects.create_index("owner_id")
    db.tasks.create_index("project_id")
    db.requirements.create_index("project_id")
    db.change_requests.create_index("project_id")
    db.risk_predictions.create_index("project_id")

    return True
