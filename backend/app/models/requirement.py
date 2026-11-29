
from pydantic import BaseModel, Field, field_validator


class RequirementAnalysisRequest(BaseModel):
    requirements: list[str] = Field(
        ...,
        min_length=2,
        max_length=50
    )

    @field_validator("requirements")
    @classmethod
    def validate_requirements(cls, requirements):
        cleaned = [r.strip() for r in requirements]

        if any(len(r) < 10 for r in cleaned):
            raise ValueError(
                "Each requirement must contain at least 10 characters"
            )

        if any(not r for r in cleaned):
            raise ValueError("Requirements cannot be empty")

        return cleaned
