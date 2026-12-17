
import { useState, useEffect } from "react";
import {
  FileText, Sparkles, CheckCircle2, CircleHelp,
  ClipboardList, Copy, RotateCcw, LoaderCircle,
  Send, Layers, Link2, ShieldCheck, Gauge
} from "lucide-react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function App() {
  const [request, setRequest] = useState("");
  const [result, setResult] = useState(null);
  const [editedBrief, setEditedBrief] = useState("");
  const [loading, setLoading] = useState(false);
  const [clarificationLoading, setClarificationLoading] = useState(false);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");
  const [clarificationError, setClarificationError] = useState("");
  const [clarificationResult, setClarificationResult] = useState(null);
  const [versionHistory, setVersionHistory] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem("briefReadyVersions")) || [];
  } catch {
    return [];
  }
});

const [selectedVersion, setSelectedVersion] = useState(null);
const [showVersionCompare, setShowVersionCompare] = useState(false);
useEffect(() => {
  localStorage.setItem(
    "briefReadyVersions",
    JSON.stringify(versionHistory)
  );
}, [versionHistory]);

function saveBriefVersion(brief, label = "Manual Save") {
  if (!brief.trim()) return;

  const newVersion = {
    id: Date.now(),
    version: versionHistory.length + 1,
    label,
    brief,
    savedAt: new Date().toLocaleString()
  };

  setVersionHistory((previous) => [
    ...previous,
    newVersion
  ]);

  setSelectedVersion(newVersion);
}

  async function analyseRequest() {
    if (request.trim().length < 10) {
      setError("Please enter at least 10 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setClarificationError("");
    setResult(null);
    setAnswers({});
    setClarificationResult(null);

    try {
      const response = await fetch(`${API_URL}/analyse`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ request })
      });

      if (!response.ok) {
        throw new Error("Unable to analyse request.");
      }

      const data = await response.json();

      setResult(data);
      setEditedBrief(data.editable_brief);
    } catch {
      setError(
        "Could not connect to BriefReady. Check whether the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleAnswerChange(questionId, value) {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: value
    }));
  }

  async function submitClarifications() {
    if (!result) return;

    const submittedAnswers = Object.fromEntries(
      Object.entries(answers).filter(([, value]) => value.trim() !== "")
    );

    if (Object.keys(submittedAnswers).length === 0) {
      setClarificationError("Please answer at least one question.");
      return;
    }

    setClarificationLoading(true);
    setClarificationError("");

    try {
      const response = await fetch(`${API_URL}/clarify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          request: result.original_request,
          answers: submittedAnswers
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to submit answers.");
      }

      setClarificationResult(data);
      setEditedBrief(data.editable_brief);
      saveBriefVersion(data.editable_brief, "Client Clarifications");
    } catch (err) {
      setClarificationError(
        err.message || "Could not submit clarification answers."
      );
    } finally {
      setClarificationLoading(false);
    }
  }
  function viewVersion(version) {
  setSelectedVersion(version);
  setEditedBrief(version.brief);
}

function compareVersions() {
  setShowVersionCompare((previous) => !previous);
}
  

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      alert("Copied successfully!");
    } catch {
      setError("Copy failed. Please select and copy the text manually.");
    }
  }

  function resetForm() {
    setRequest("");
    setResult(null);
    setEditedBrief("");
    setAnswers({});
    setError("");
    setClarificationError("");
    setClarificationResult(null);
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand">
          <div className="brand-icon">
            <FileText size={22} />
          </div>
          BriefReady
        </div>
        <span className="nav-label">Make every project clear.</span>
      </header>

      <main className="main-container">
        <section className="hero">
          <div className="eyebrow">
            <Sparkles size={15} />
            SMART PROJECT BRIEF REVIEW
          </div>

          <h1>
            Turn vague requests into
            <span> clear project briefs.</span>
          </h1>

          <p>
            Understand what your client wants.
            Identify unclear requirements, missing decisions
            and the questions you need to ask.
          </p>
        </section>

        <section className="workspace">
          <div className="section-heading">
            <div>
              <h2>Paste your project request</h2>
              <p>Start with the original message from your client.</p>
            </div>
            <span className="step-label">STEP 01</span>
          </div>

          <textarea
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            placeholder="Example: I need a modern restaurant website with online ordering and payment. Make it simple and deliver ASAP..."
          />

          <div className="input-footer">
            <span>{request.length} characters</span>
            <button className="clear-button" onClick={resetForm}>
              <RotateCcw size={14} /> Clear
            </button>
          </div>

          <button
            className="analyse-button"
            onClick={analyseRequest}
            disabled={loading || clarificationLoading}
          >
            {loading ? (
              <>
                <LoaderCircle className="spin" size={17} />
                Analysing...
              </>
            ) : (
              <>
                <Sparkles size={17} />
                Analyse Request
              </>
            )}
          </button>

          {error && <p className="error-message">{error}</p>}
        </section>

        {result && (
          <section className="results">
            <div className="results-heading">
              <div>
                <span className="step-label">ANALYSIS RESULTS</span>
                <h2>Your project request review</h2>
                <p>Review the findings before sharing them with your client.</p>
              </div>
              <CheckCircle2 color="#16845b" size={26} />
            </div>

            <div className="result-card">
              <h3>Original client request</h3>
              <p>{result.original_request}</p>
            </div>

            {/* ADVANCED INTELLIGENCE: PROJECT DOMAIN */}
            <div className="analysis-card">
              <h3><Layers size={18} /> Detected project domain</h3>

              {result.project_domains?.length ? (
                result.project_domains.map((item, i) => (
                  <div className="analysis-item" key={i}>
                    <strong>{item.domain}</strong>
                    <p>Detected from: "{item.evidence}"</p>
                  </div>
                ))
              ) : (
                <p>No specific project domain identified.</p>
              )}
            </div>

            <div className="analysis-grid">
              <div className="analysis-card confirmed">
                <h3><CheckCircle2 size={18} /> Confirmed requirements</h3>
                {result.confirmed_requirements.length ? (
                  result.confirmed_requirements.map((item, i) => (
                    <div className="analysis-item" key={i}>
                      <strong>{item.requirement}</strong>
                      <p>Evidence: "{item.evidence}"</p>
                    </div>
                  ))
                ) : <p>No explicit requirements identified.</p>}
              </div>

              <div className="analysis-card unclear">
                <h3><CircleHelp size={18} /> Unclear wording</h3>
                {result.unclear_requirements.length ? (
                  result.unclear_requirements.map((item, i) => (
                    <div className="analysis-item" key={i}>
                      <strong>"{item.term}"</strong>
                      <p>{item.reason}</p>
                    </div>
                  ))
                ) : <p>No obvious vague terms detected.</p>}
              </div>
            </div>

            <div className="analysis-card missing">
              <h3><ClipboardList size={18} /> Missing decisions</h3>
              {result.missing_decisions.length ? (
                result.missing_decisions.map((item, i) => (
                  <div className="analysis-item" key={i}>
                    <strong>{item.decision}</strong>
                    <p>{item.question}</p>
                  </div>
                ))
              ) : <p>No additional decisions identified.</p>}
            </div>

            {/* ADVANCED INTELLIGENCE: FEATURE DEPENDENCIES */}
            <div className="analysis-card">
              <h3><Link2 size={18} /> Feature dependencies</h3>

              {result.feature_dependencies?.length ? (
                result.feature_dependencies.map((item, i) => (
                  <div className="analysis-item" key={i}>
                    <strong>{item.feature}</strong>
                    <p>Requires: {item.required_dependency}</p>
                    <p>{item.reason}</p>
                    <span className="priority">{item.status}</span>
                  </div>
                ))
              ) : (
                <p>No additional feature dependencies identified.</p>
              )}
            </div>

            {/* ADVANCED INTELLIGENCE: SCOPE BOUNDARIES */}
            <div className="analysis-card">
              <h3><ShieldCheck size={18} /> Scope boundaries</h3>

              {result.scope_boundaries?.length ? (
                result.scope_boundaries.map((item, i) => (
                  <div className="analysis-item" key={i}>
                    <strong>{item.evidence}</strong>
                    <p>Status: {item.status}</p>
                  </div>
                ))
              ) : (
                <p>No explicit scope exclusions identified.</p>
              )}
            </div>

            {/* ADVANCED INTELLIGENCE: ACCEPTANCE CRITERIA */}
            <div className="analysis-card">
              <h3><Gauge size={18} /> Measurable acceptance criteria</h3>

              {result.acceptance_criteria?.length ? (
                result.acceptance_criteria.map((item, i) => (
                  <div className="analysis-item" key={i}>
                    <strong>{item.criterion}</strong>
                    <p>Status: {item.status}</p>
                  </div>
                ))
              ) : (
                <p>
                  No measurable acceptance criteria specified.
                  Ask the client to provide measurable targets.
                </p>
              )}
            </div>

            <div className="analysis-card">
              <h3><ClipboardList size={18} /> Deliverables checklist</h3>
              {result.deliverables_checklist.length ? (
                result.deliverables_checklist.map((item, i) => (
                  <label className="check-item" key={i}>
                    <input type="checkbox" />
                    <span>{item.item}</span>
                  </label>
                ))
              ) : <p>Deliverables need clarification.</p>}
            </div>

            <div className="analysis-card">
              <h3><CircleHelp size={18} /> Questions for the client</h3>

              {result.client_questions.length ? (
                result.client_questions.map((item) => {
                  const answered = clarificationResult?.confirmed_answers
                    ?.some((answer) => answer.id === item.id);

                  return (
                    <div className="analysis-item" key={item.id}>
                      <div className="question-heading">
                        <span className="priority">{item.priority}</span>
                        {answered && (
                          <span className="answered-label">
                            <CheckCircle2 size={14} /> Answered
                          </span>
                        )}
                      </div>

                      <p>{item.question}</p>
                      <small>{item.reason}</small>

                      <input
                        className="answer-input"
                        type="text"
                        placeholder="Enter client's answer..."
                        value={answers[item.id] || ""}
                        onChange={(e) =>
                          handleAnswerChange(item.id, e.target.value)
                        }
                        disabled={answered || clarificationLoading}
                      />
                    </div>
                  );
                })
              ) : (
                <p>No questions generated.</p>
              )}

              {clarificationResult && (
                <p className="success-message">
                  Successfully recorded{" "}
                  {clarificationResult.confirmed_answers.length} answer(s).
                  {" "}
                  {clarificationResult.unanswered_questions.length} question(s)
                  still pending.
                </p>
              )}

              {clarificationError && (
                <p className="error-message">{clarificationError}</p>
              )}

              {result.client_questions.length > 0 && (
                <button
                  className="submit-answers-button"
                  onClick={submitClarifications}
                  disabled={clarificationLoading}
                >
                  {clarificationLoading ? (
                    <>
                      <LoaderCircle className="spin" size={17} />
                      Updating brief...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Submit Answers
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="analysis-card">
              <h3><FileText size={18} /> Editable project brief</h3>
              <textarea
                className="brief-editor"
                value={editedBrief}
                onChange={(e) => setEditedBrief(e.target.value)}
              />
              <button
                className="copy-button"
                onClick={() => copyText(editedBrief)}
              >
                <Copy size={16} /> Copy edited brief
              </button>
            </div>

<div className="analysis-card version-history">
  <h3><RotateCcw size={18} /> Project Brief Version History</h3>

  <button
    className="submit-answers-button"
    onClick={() => saveBriefVersion(editedBrief, "Manual Save")}
    disabled={!editedBrief.trim()}
  >
    Save Current Version
  </button>

  {versionHistory.length === 0 ? (
    <p>No saved versions yet.</p>
  ) : (
    <>
      {versionHistory.map((version) => (
        <div className="analysis-item" key={version.id}>
          <strong>
            Version {version.version} — {version.label}
          </strong>
          <p>{version.savedAt}</p>

          <button
            className="copy-button"
            onClick={() => {
              console.log("Selected version:", version);
              viewVersion(version);
            }}
          >
            View this version
          </button>
        </div>
      ))}

      {versionHistory.length >= 2 && (
        <button
          className="copy-button"
          onClick={compareVersions}
        >
          {showVersionCompare ? "Hide Comparison" : "Compare Versions"}
        </button>
      )}

      {showVersionCompare && versionHistory.length >= 2 && (
        <div className="analysis-grid">
          <div className="analysis-card">
            <h3>Selected Version</h3>
            <p>
              {(selectedVersion && selectedVersion.id !== versionHistory[versionHistory.length - 1].id)
              ? selectedVersion.brief
              : versionHistory[versionHistory.length - 2].brief}
            </p>
            <pre>{(selectedVersion && selectedVersion.id !== versionHistory[versionHistory.length - 1].id)
            ? `Version ${selectedVersion.version}`
             : `Version ${versionHistory[versionHistory.length - 2].version}`}
            </pre>
          </div>

          <div className="analysis-card">
            <h3>Latest Version</h3>
            <p>
              Version {versionHistory[versionHistory.length - 1].version}
            </p>
            <pre>{versionHistory[versionHistory.length - 1].brief}</pre>
          </div>
        </div>
      )}
    </>
  )}
</div>

          </section>
        )}

        <footer>BriefReady · Make every project clear.</footer>
      </main>
    </div>
  );
}

export default App;
