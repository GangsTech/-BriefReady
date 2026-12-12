
import { useState } from "react";
import {
  FileText, Sparkles, CheckCircle2, CircleHelp,
  ClipboardList, Copy, RotateCcw, LoaderCircle
} from "lucide-react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function App() {
  const [request, setRequest] = useState("");
  const [result, setResult] = useState(null);
  const [editedBrief, setEditedBrief] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyseRequest() {
    if (request.trim().length < 10) {
      setError("Please enter at least 10 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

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
    } catch (err) {
      setError(
        "Could not connect to BriefReady. Check whether the backend is running."
      );
    } finally {
      setLoading(false);
    }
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
    setError("");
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
            disabled={loading}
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
                result.client_questions.map((item, i) => (
                  <div className="analysis-item" key={i}>
                    <span className="priority">{item.priority}</span>
                    <p>{item.question}</p>
                    <small>{item.reason}</small>
                  </div>
                ))
              ) : <p>No questions generated.</p>}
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
          </section>
        )}

        <footer>BriefReady · Make every project clear.</footer>
      </main>
    </div>
  );
}

export default App;
