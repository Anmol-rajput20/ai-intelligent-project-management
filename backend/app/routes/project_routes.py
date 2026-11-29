
from fastapi import APIRouter, HTTPException
from datetime import datetime, timezone
from bson import ObjectId

from app.database.connection import db
from app.models.project import ProjectCreate
from bson import ObjectId

router = APIRouter(prefix="/projects", tags=["Projects"])


@router.post("/")
def create_project(project: ProjectCreate):
    try:
        project_data = project.model_dump(mode="json")
        project_data["created_at"] = datetime.now(timezone.utc)

        result = db.projects.insert_one(project_data)

        return {
            "status": "success",
            "message": "Project created successfully",
            "project_id": str(result.inserted_id)
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to create project"
        )


@router.get("/")
def get_projects():
    try:
        projects = list(db.projects.find())

        for project in projects:
            project["_id"] = str(project["_id"])

        return {
            "status": "success",
            "count": len(projects),
            "projects": projects
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve projects"
        )




@router.put("/{project_id}")
def update_project(project_id: str, project: ProjectCreate):
    try:
        if not ObjectId.is_valid(project_id):
            raise HTTPException(status_code=400, detail="Invalid project ID")

        project_data = project.model_dump(mode="json")

        result = db.projects.update_one(
            {"_id": ObjectId(project_id)},
            {"$set": project_data}
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Project not found")

        return {
            "status": "success",
            "message": "Project updated successfully"
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Unable to update project")


@router.delete("/{project_id}")
def delete_project(project_id: str):
    try:
        if not ObjectId.is_valid(project_id):
            raise HTTPException(status_code=400, detail="Invalid project ID")

        result = db.projects.delete_one(
            {"_id": ObjectId(project_id)}
        )

        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Project not found")

        return {
            "status": "success",
            "message": "Project deleted successfully"
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Unable to delete project")

