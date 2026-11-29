from fastapi import FastAPI, HTTPException
from app.database.connection import check_database_connection
from fastapi import FastAPI
from app.routes.project_routes import router as project_router
from app.routes.task_routes import router as task_router
from app.routes.requirement_routes import router as requirement_router
from app.routes.risk_routes import router as risk_router
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="AI-Based Intelligent Software Project Management System",
    description="An intelligent platform for software project management, requirement analysis, and risk prediction.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(project_router)
app.include_router(task_router)
app.include_router(requirement_router)
app.include_router(risk_router)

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

@app.get("/health/database")
def database_health():
    try:
        check_database_connection()

        return {
            "status": "success",
            "message": "MongoDB Atlas connected successfully!"
        }

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed. Check your MongoDB configuration."
        )
