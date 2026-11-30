
from fastapi import APIRouter, HTTPException, Depends
from app.dependencies.auth import get_current_user

from app.models.requirement import RequirementAnalysisRequest
from app.services.requirement_analyzer import (
    analyze_requirements,
    SIMILARITY_THRESHOLD
)

router = APIRouter(
    prefix="/requirements",
    tags=["Requirement Analysis"]
)


@router.post("/analyze")
def analyze_requirement_endpoint(
    request: RequirementAnalysisRequest,
    current_user=Depends(get_current_user)
):
    try:
        results = analyze_requirements(request.requirements)

        return {
            "status": "success",
            "total_requirements": len(request.requirements),
            "similarity_threshold": SIMILARITY_THRESHOLD * 100,
            "potential_duplicates": sum(
                1 for result in results
                if result["status"] == "Potential Duplicate"
            ),
            "results": results
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Requirement analysis failed: {str(e)}"
        )
