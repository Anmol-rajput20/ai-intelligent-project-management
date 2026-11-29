
from datetime import date


def analyze_project_risk(project: dict, tasks: list[dict]) -> dict:
    today = date.today()

    total_tasks = len(tasks)

    completed_tasks = [
        task for task in tasks
        if task.get("status") == "Completed"
    ]

    incomplete_tasks = [
        task for task in tasks
        if task.get("status") != "Completed"
    ]

    overdue_tasks = []
    upcoming_tasks = []
    unassigned_tasks = []
    high_priority_tasks = []

    total_estimated_hours = 0
    workload = {}

    for task in tasks:
        due_date = date.fromisoformat(task["due_date"])
        start_date = date.fromisoformat(task["start_date"])

        assigned_to = task.get("assigned_to")
        estimated_hours = float(task.get("estimated_hours", 0))

        total_estimated_hours += estimated_hours

        if task.get("status") != "Completed":
            if due_date < today:
                overdue_tasks.append(task)

            elif (due_date - today).days <= 3:
                upcoming_tasks.append(task)

            if not assigned_to:
                unassigned_tasks.append(task)

            if task.get("priority") in ["High", "Critical"]:
                high_priority_tasks.append(task)

            if assigned_to:
                workload[assigned_to] = (
                    workload.get(assigned_to, 0) + estimated_hours
                )

    risks = []
    risk_score = 0
    recommendations = []

    # 1. Schedule risk
    if overdue_tasks:
        score = min(len(overdue_tasks) * 15, 40)
        risk_score += score

        risks.append({
            "category": "Schedule",
            "severity": "High" if len(overdue_tasks) >= 2 else "Medium",
            "description": (
                f"{len(overdue_tasks)} task(s) are overdue."
            ),
            "affected_tasks": [
                task["title"] for task in overdue_tasks
            ],
            "score": score
        })

        recommendations.append(
            "Review overdue tasks and revise their deadlines or priorities."
        )

    if upcoming_tasks:
        score = min(len(upcoming_tasks) * 5, 15)
        risk_score += score

        risks.append({
            "category": "Schedule",
            "severity": "Medium",
            "description": (
                f"{len(upcoming_tasks)} incomplete task(s) "
                "are due within the next 3 days."
            ),
            "affected_tasks": [
                task["title"] for task in upcoming_tasks
            ],
            "score": score
        })

        recommendations.append(
            "Monitor upcoming deadlines and focus on tasks nearing completion."
        )

    # 2. Resource risk
    if unassigned_tasks:
        score = min(len(unassigned_tasks) * 5, 20)
        risk_score += score

        risks.append({
            "category": "Resource",
            "severity": "High" if len(unassigned_tasks) >= 3 else "Medium",
            "description": (
                f"{len(unassigned_tasks)} incomplete task(s) "
                "have no assigned team member."
            ),
            "affected_tasks": [
                task["title"] for task in unassigned_tasks
            ],
            "score": score
        })

        recommendations.append(
            "Assign owners to unassigned tasks to improve accountability."
        )

    # 3. Priority risk
    if high_priority_tasks:
        score = min(len(high_priority_tasks) * 5, 20)
        risk_score += score

        risks.append({
            "category": "Scope",
            "severity": "High" if len(high_priority_tasks) >= 3 else "Medium",
            "description": (
                f"{len(high_priority_tasks)} incomplete task(s) "
                "have High or Critical priority."
            ),
            "affected_tasks": [
                task["title"] for task in high_priority_tasks
            ],
            "score": score
        })

        recommendations.append(
            "Review high-priority tasks and ensure sufficient resources."
        )

    # 4. Workload information
    workload_details = [
        {
            "assigned_to": member,
            "estimated_hours": hours
        }
        for member, hours in workload.items()
    ]

    # Overall risk score (capped at 100)
    risk_score = min(risk_score, 100)

    if total_tasks == 0:
        overall_severity = "Insufficient Data"
    elif risk_score >= 50:
        overall_severity = "High"
    elif risk_score >= 20:
        overall_severity = "Medium"
    else:
        overall_severity = "Low"

    # Project progress
    progress = (
        round(len(completed_tasks) / total_tasks * 100, 2)
        if total_tasks else 0
    )

    return {
        "project_id": str(project["_id"]),
        "project_name": project["name"],
        "overall_risk_score": risk_score,
        "overall_severity": overall_severity,
        "total_tasks": total_tasks,
        "completed_tasks": len(completed_tasks),
        "overdue_tasks": len(overdue_tasks),
        "upcoming_tasks": len(upcoming_tasks),
        "unassigned_tasks": len(unassigned_tasks),
        "high_priority_tasks": len(high_priority_tasks),
        "progress_percentage": progress,
        "total_estimated_hours": round(total_estimated_hours, 2),
        "workload_distribution": workload_details,
        "budget": project.get("budget"),
        "budget_analysis": "Unavailable: actual expenditure is not tracked.",
        "risks": risks,
        "recommendations": recommendations
    }
