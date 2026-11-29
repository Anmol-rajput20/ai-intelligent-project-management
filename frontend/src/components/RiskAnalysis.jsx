
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Users,
  Flag,
  RefreshCw,
  Loader2,
  CheckCircle,
  Info,
} from "lucide-react";

import { getAllProjectRisks } from "../services/api";

const severityStyles = {
  High: "bg-red-100 text-red-700 border-red-200",
  Medium: "bg-amber-100 text-amber-700 border-amber-200",
  Low: "bg-green-100 text-green-700 border-green-200",
  "Insufficient Data": "bg-slate-100 text-slate-600 border-slate-200",
};

function RiskAnalysis() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProject, setSelectedProject] = useState("all");

  const loadRisks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllProjectRisks();

      setProjects(response.data.projects || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load project risk analysis."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRisks();
  }, []);

  const filteredProjects =
    selectedProject === "all"
      ? projects
      : projects.filter(
          (project) => project.project_id === selectedProject
        );

  const assessedProjects = projects.filter(
    (project) => project.overall_severity !== "Insufficient Data"
  );

  const highRiskCount = assessedProjects.filter(
    (project) => project.overall_severity === "High"
  ).length;

  const mediumRiskCount = assessedProjects.filter(
    (project) => project.overall_severity === "Medium"
  ).length;

  const lowRiskCount = assessedProjects.filter(
    (project) => project.overall_severity === "Low"
  ).length;

  const totalOverdue = projects.reduce(
    (sum, project) => sum + project.overdue_tasks,
    0
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin text-indigo-600" size={30} />
        <span className="ml-3 text-slate-600">
          Analyzing project risks...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6">
        <p className="text-red-700 font-medium">{error}</p>
        <button
          onClick={loadRisks}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Project Risk Overview
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Identify project risks and review mitigation recommendations.
          </p>
        </div>

        <button
          onClick={loadRisks}
          className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh Analysis
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryCard
          title="High Risk Projects"
          value={highRiskCount}
          icon={ShieldAlert}
          color="text-red-600"
          bg="bg-red-50"
        />

        <SummaryCard
          title="Medium Risk Projects"
          value={mediumRiskCount}
          icon={AlertTriangle}
          color="text-amber-600"
          bg="bg-amber-50"
        />

        <SummaryCard
          title="Low Risk Projects"
          value={lowRiskCount}
          icon={ShieldCheck}
          color="text-green-600"
          bg="bg-green-50"
        />

        <SummaryCard
          title="Overdue Tasks"
          value={totalOverdue}
          icon={Clock}
          color="text-indigo-600"
          bg="bg-indigo-50"
        />
      </div>

      {/* Project Filter */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Select Project
        </label>

        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          className="w-full sm:w-80 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">All Projects</option>

          {projects.map((project) => (
            <option
              key={project.project_id}
              value={project.project_id}
            >
              {project.project_name}
            </option>
          ))}
        </select>
      </div>

      {/* Project Risk Cards */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <Info className="mx-auto text-slate-400 mb-3" size={32} />
          <p className="text-slate-600">No projects found.</p>
        </div>
      ) : (
        filteredProjects.map((project) => (
          <div
            key={project.project_id}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-6"
          >
            {/* Project Heading */}
            <div className="flex flex-col sm:flex-row sm:justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">
                  {project.project_name}
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  {project.completed_tasks} of {project.total_tasks} tasks completed
                </p>
              </div>

              <div className="flex items-center gap-3">
                {project.overall_severity !== "Insufficient Data" && (
                  <div className="text-right">
                    <p className="text-xs text-slate-500">
                      Risk Score
                    </p>
                    <p className="text-2xl font-bold text-slate-800">
                      {project.overall_risk_score}/100
                    </p>
                  </div>
                )}

                <span
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                    severityStyles[project.overall_severity]
                  }`}
                >
                  {project.overall_severity}
                </span>
              </div>
            </div>

            {project.total_tasks === 0 ? (
              <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-600">
                Not enough task data to assess this project's risk.
                Add project tasks to enable risk analysis.
              </div>
            ) : (
              <>
                {/* Progress */}
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-600 font-medium">
                      Project Progress
                    </span>
                    <span className="font-semibold text-slate-800">
                      {project.progress_percentage}%
                    </span>
                  </div>

                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all"
                      style={{
                        width: `${project.progress_percentage}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Task Statistics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricCard
                    label="Overdue"
                    value={project.overdue_tasks}
                    icon={Clock}
                    color="text-red-600"
                  />

                  <MetricCard
                    label="Upcoming"
                    value={project.upcoming_tasks}
                    icon={AlertTriangle}
                    color="text-amber-600"
                  />

                  <MetricCard
                    label="Unassigned"
                    value={project.unassigned_tasks}
                    icon={Users}
                    color="text-indigo-600"
                  />

                  <MetricCard
                    label="High Priority"
                    value={project.high_priority_tasks}
                    icon={Flag}
                    color="text-purple-600"
                  />
                </div>

                {/* Identified Risks */}
                <div>
                  <h4 className="font-semibold text-slate-800 mb-3">
                    Identified Risks
                  </h4>

                  {project.risks.length === 0 ? (
                    <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg p-3">
                      <CheckCircle size={18} />
                      No risk indicators detected by the current rules.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {project.risks.map((risk, index) => (
                        <div
                          key={`${risk.category}-${index}`}
                          className="border border-slate-200 rounded-lg p-4"
                        >
                          <div className="flex flex-wrap justify-between gap-2">
                            <div>
                              <p className="font-semibold text-slate-800">
                                {risk.category} Risk
                              </p>
                              <p className="text-sm text-slate-600 mt-1">
                                {risk.description}
                              </p>
                            </div>

                            <span
                              className={`h-fit px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                severityStyles[risk.severity]
                              }`}
                            >
                              {risk.severity}
                            </span>
                          </div>

                          {risk.affected_tasks.length > 0 && (
                            <div className="mt-3">
                              <p className="text-xs font-medium text-slate-500 mb-1">
                                Affected Tasks
                              </p>

                              <div className="flex flex-wrap gap-2">
                                {risk.affected_tasks.map((task, i) => (
                                  <span
                                    key={i}
                                    className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md"
                                  >
                                    {task}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recommendations */}
                <div>
                  <h4 className="font-semibold text-slate-800 mb-3">
                    Recommended Actions
                  </h4>

                  {project.recommendations.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No specific recommendations at this time.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {project.recommendations.map((item, index) => (
                        <li
                          key={index}
                          className="flex gap-2 text-sm text-slate-600"
                        >
                          <CheckCircle
                            size={17}
                            className="text-green-600 shrink-0 mt-0.5"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Budget Information */}
                <div className="border-t border-slate-100 pt-4 text-sm">
                  <p className="font-medium text-slate-700">
                    Allocated Budget: ₹
                    {Number(project.budget || 0).toLocaleString("en-IN")}
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    {project.budget_analysis}
                  </p>
                </div>
              </>
            )}
          </div>
        ))
      )}

      <p className="text-xs text-slate-400">
        Risk scores are generated using rule-based indicators and are intended
        for decision support. They are not trained ML predictions or calibrated
        delay probabilities.
      </p>
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon, color, bg }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="text-2xl font-bold text-slate-800 mt-2">
            {value}
          </p>
        </div>

        <div className={`${bg} ${color} p-3 rounded-xl`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon: Icon, color }) {
  return (
    <div className="bg-slate-50 rounded-lg p-3">
      <Icon size={18} className={color} />
      <p className="text-xl font-bold text-slate-800 mt-2">
        {value}
      </p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

export default RiskAnalysis;
