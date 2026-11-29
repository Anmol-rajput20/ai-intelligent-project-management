
import { useState } from "react";
import { analyzeRequirements } from "../services/api";
import { Brain, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";

export default function RequirementAnalysis() {
  const [input, setInput] = useState("");
  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    const requirements = input
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

    if (requirements.length < 2) {
      setError("Please enter at least two requirements.");
      return;
    }

    setLoading(true);
    setError("");
    setResults([]);
    setSummary(null);

    try {
      const response = await analyzeRequirements(requirements);

      setResults(response.data.results);
      setSummary(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to analyze requirements. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Brain className="text-violet-600" size={26} />
          <h2 className="text-2xl font-bold text-gray-800">
            AI Requirement Analysis
          </h2>
        </div>
        <p className="mt-2 text-sm text-gray-500">
          Analyze software requirements using NLP and semantic similarity.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <label className="mb-3 block font-semibold text-gray-700">
          Enter Requirements
        </label>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            "Enter one requirement per line...\n\nExample:\nUsers should be able to reset their password.\nUsers must be able to recover forgotten passwords."
          }
          rows={7}
          className="w-full rounded-lg border border-gray-300 p-4 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
        />

        <p className="mt-2 text-xs text-gray-500">
          Enter at least 2 requirements, one per line. Maximum 50.
        </p>

        {error && (
          <p className="mt-3 text-sm text-red-600">{error}</p>
        )}

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="mt-5 flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Brain size={18} />
              Analyze Requirements
            </>
          )}
        </button>
      </div>

      {summary && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-gray-500">Total Requirements</p>
              <p className="mt-2 text-3xl font-bold text-gray-800">
                {summary.total_requirements}
              </p>
            </div>

            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-gray-500">Comparisons Made</p>
              <p className="mt-2 text-3xl font-bold text-gray-800">
                {results.length}
              </p>
            </div>

            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-gray-500">Potential Duplicates</p>
              <p className="mt-2 text-3xl font-bold text-orange-600">
                {summary.potential_duplicates}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-gray-800">
                Analysis Results
              </h3>
              <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-700">
                Similarity threshold: {summary.similarity_threshold}%
              </span>
            </div>

            <div className="space-y-4">
              {results.map((item, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-gray-700">
                      Comparison {index + 1}
                    </span>

                    {item.status === "Potential Duplicate" ? (
                      <span className="flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-700">
                        <AlertTriangle size={14} />
                        Potential Duplicate
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                        <CheckCircle size={14} />
                        Not Similar
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <p>
                      <strong>Requirement 1:</strong> {item.requirement_1}
                    </p>
                    <p>
                      <strong>Requirement 2:</strong> {item.requirement_2}
                    </p>
                  </div>

                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-xs text-gray-500">
                      <span>Semantic similarity</span>
                      <strong>{item.similarity_score}%</strong>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className={`h-full rounded-full ${
                          item.status === "Potential Duplicate"
                            ? "bg-orange-500"
                            : "bg-violet-500"
                        }`}
                        style={{
                          width: `${Math.min(item.similarity_score, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
