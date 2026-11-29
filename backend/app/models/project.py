
from datetime import date
from enum import Enum

from pydantic import BaseModel, Field, model_validator


class ProjectStatus(str, Enum):
    PLANNING = "Planning"
    IN_PROGRESS = "In Progress"
    ON_HOLD = "On Hold"
    COMPLETED = "Completed"


class ProjectCreate(BaseModel):
    name: str = Field(..., min_length=3, max_length=100)
    description: str = Field(..., min_length=10)
    start_date: date
    end_date: date
    budget: float = Field(..., gt=0)
    status: ProjectStatus = ProjectStatus.PLANNING

    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date <= self.start_date:
            raise ValueError("End date must be after start date")
        return self
