
from fastapi import FastAPI

app = FastAPI(
    title="AI-Based Intelligent Software Project Management System",
    description="An intelligent platform for software project management, requirement analysis, and risk prediction.",
    version="1.0.0"
)

@app.get("/")
def home():
    return {
        "message": "AI-Based Intelligent Software Project Management System API is running!",
        "status": "success"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
