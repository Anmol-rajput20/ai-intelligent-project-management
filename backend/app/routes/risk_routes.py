
from bson import ObjectId
from fastapi import APIRouter, HTTPException, Depends
from app.dependencies.auth import get_current_user

from app.database.connection import db
from app.services.risk_analyzer import analyze_project_risk

router = APIRouter(prefix="/risk", tags=["Risk Analysis"])


@router.get("/project/{project_id}")
def get_project_risk(
    project_id: str,
    current_user=Depends(get_current_user)):
    try:
        if not ObjectId.is_valid(project_id):
            raise HTTPException(
                status_code=400,
                detail="Invalid project ID"
            )

        project = db.projects.find_one(
            {"_id": ObjectId(project_id)}
        )

        if not project:
            raise HTTPException(
                status_code=404,
                detail="Project not found"
            )

        tasks = list(
            db.tasks.find({"project_id": project_id})
        )

        result = analyze_project_risk(project, tasks)

        return {
            "status": "success",
            "risk_analysis": result
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Risk analysis failed: {str(e)}"
        )


@router.get("/all")
def get_all_project_risks(
    current_user=Depends(get_current_user)
):
    try:
        projects = list(db.projects.find())

        results = []

        for project in projects:
            tasks = list(
                db.tasks.find({
                    "project_id": str(project["_id"])
                })
            )

            results.append(
                analyze_project_risk(project, tasks)
            )

        return {
            "status": "success",
            "total_projects": len(results),
            "projects": results
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to analyze project risks: {str(e)}"
        )
