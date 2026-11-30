
from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, HTTPException, Depends

from app.database.connection import db
from app.models.task import TaskCreate, TaskUpdate
from app.models.user import UserRole
from app.dependencies.auth import get_current_user, require_roles

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.post("/")
def create_task(
    task: TaskCreate,
    current_user=Depends(
        require_roles(UserRole.ADMIN, UserRole.PROJECT_MANAGER)
    )):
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
def get_project_tasks(
    project_id: str,
    current_user=Depends(get_current_user)):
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
def update_task(task_id: str, task: TaskUpdate,current_user=Depends(get_current_user)):
    try:
        if not ObjectId.is_valid(task_id):
            raise HTTPException(
                status_code=400,
                detail="Invalid task ID"
            )

        # Find the existing task
        existing_task = db.tasks.find_one(
            {"_id": ObjectId(task_id)}
        )

        if not existing_task:
            raise HTTPException(
                status_code=404,
                detail="Task not found"
            )

        # Get only the fields supplied by the user
        task_data = task.model_dump(
            mode="json",
            exclude_unset=True
        )

        if not task_data:
            raise HTTPException(
                status_code=400,
                detail="No fields provided for update"
            )

        # Validate project if project_id is being updated
        if "project_id" in task_data:
            if not task_data["project_id"] or not ObjectId.is_valid(task_data["project_id"]):
                raise HTTPException(
                    status_code=400,
                    detail="Invalid project ID"
                )

            project = db.projects.find_one(
                {"_id": ObjectId(task_data["project_id"])}
            )

            if not project:
                raise HTTPException(
                    status_code=404,
                    detail="Project not found"
                )

        # Validate dates using existing and updated values
        merged_data = {**existing_task, **task_data}

        if merged_data["due_date"] < merged_data["start_date"]:
            raise HTTPException(
                status_code=400,
                detail="Due date cannot be before start date"
            )

        # Apply only the supplied changes
        db.tasks.update_one(
            {"_id": ObjectId(task_id)},
            {"$set": task_data}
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
def delete_task(
    task_id: str,
    current_user=Depends(
        require_roles(UserRole.ADMIN,UserRole.PROJECT_MANAGER)
    )):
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
