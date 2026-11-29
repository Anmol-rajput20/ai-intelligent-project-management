
from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, HTTPException

from app.database.connection import db
from app.models.task import TaskCreate

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.post("/")
def create_task(task: TaskCreate):
    try:
        if not ObjectId.is_valid(task.project_id):
            raise HTTPException(status_code=400, detail="Invalid project ID")

        # Check whether the parent project exists
        project = db.projects.find_one(
            {"_id": ObjectId(task.project_id)}
        )

        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        task_data = task.model_dump(mode="json")
        task_data["created_at"] = datetime.now(timezone.utc)

        result = db.tasks.insert_one(task_data)

        return {
            "status": "success",
            "message": "Task created successfully",
            "task_id": str(result.inserted_id)
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Unable to create task")


@router.get("/project/{project_id}")
def get_project_tasks(project_id: str):
    try:
        if not ObjectId.is_valid(project_id):
            raise HTTPException(status_code=400, detail="Invalid project ID")

        tasks = list(
            db.tasks.find({"project_id": project_id})
        )

        for task in tasks:
            task["_id"] = str(task["_id"])

        return {
            "status": "success",
            "count": len(tasks),
            "tasks": tasks
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Unable to retrieve tasks")



@router.put("/{task_id}")
def update_task(task_id: str, task: TaskCreate):
    try:
        if not ObjectId.is_valid(task_id):
            raise HTTPException(
                status_code=400,
                detail="Invalid task ID"
            )

        if not ObjectId.is_valid(task.project_id):
            raise HTTPException(
                status_code=400,
                detail="Invalid project ID"
            )

        # Verify that the project exists
        project = db.projects.find_one(
            {"_id": ObjectId(task.project_id)}
        )

        if not project:
            raise HTTPException(
                status_code=404,
                detail="Project not found"
            )

        task_data = task.model_dump(mode="json")

        result = db.tasks.update_one(
            {"_id": ObjectId(task_id)},
            {"$set": task_data}
        )

        if result.matched_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Task not found"
            )

        return {
            "status": "success",
            "message": "Task updated successfully"
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to update task"
        )


@router.delete("/{task_id}")
def delete_task(task_id: str):
    try:
        if not ObjectId.is_valid(task_id):
            raise HTTPException(
                status_code=400,
                detail="Invalid task ID"
            )

        result = db.tasks.delete_one(
            {"_id": ObjectId(task_id)}
        )

        if result.deleted_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Task not found"
            )

        return {
            "status": "success",
            "message": "Task deleted successfully"
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to delete task"
        )
