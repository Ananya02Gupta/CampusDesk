
import { useCallback, useEffect, useState } from "react";
import "./App.css";

const API_URL = "https://campusdesk-1-34ep.onrender.com/api/issues";

function App() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [activePage, setActivePage] = useState("Dashboard");

  const [notification, setNotification] = useState("");

const showNotification = (message) => {
  setNotification(message);
};

  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "OPEN",
    priority: "MEDIUM",
  });

  const fetchIssues = useCallback(async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Could not load issues");
      }

      const data = await response.json();
      setIssues(data);
      setError("");
    } catch {
      setError("Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);
  useEffect(() => {
  if (!notification) return;

  const timer = setTimeout(() => {
    setNotification("");
  }, 3000);

  return () => clearTimeout(timer);
}, [notification]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        throw new Error("Create failed");
      }

      setForm({
        title: "",
        description: "",
        status: "OPEN",
        priority: "MEDIUM",
      });

      await fetchIssues();
    } catch {
      setError("Could not create issue.");
    }
    showNotification("Issue created successfully!");
  };

  const updateStatus = async (issue) => {
    const updatedIssue = {
  ...issue,
  status:
    issue.status === "OPEN"
      ? "IN_PROGRESS"
      : issue.status === "IN_PROGRESS"
      ? "RESOLVED"
      : "OPEN",
};

    try {
      const response = await fetch(
        `${API_URL}/${issue.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedIssue),
        }
      );

      if (!response.ok) {
        throw new Error("Update failed");
      }

      await fetchIssues();
    } catch {
      setError("Could not update issue.");
    }

    showNotification("Issue status updated successfully!");

  };

  const deleteIssue = async (id) => {
    if (!window.confirm("Delete this issue?")) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/${id}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      await fetchIssues();
    } catch {
      setError("Could not delete issue.");
    }

    showNotification("Issue deleted successfully!");

  };

  // Dashboard Statistics

  const total = issues.length;

  const openCount = issues.filter(
    (i) => i.status === "OPEN"
  ).length;

  const progressCount = issues.filter(
    (i) => i.status === "IN_PROGRESS"
  ).length;

const resolvedCount = issues.filter(
  (i) => i.status === "RESOLVED"
).length;

  const highCount = issues.filter(
    (i) => i.priority === "HIGH"
  ).length;

  const lowCount = issues.filter(
    (i) => i.priority === "LOW"
  ).length;

  const mediumCount = issues.filter(
    (i) => i.priority === "MEDIUM"
  ).length;

  const percentage = (count) =>
    total ? (count / total) * 100 : 0;

  const filteredIssues = issues.filter((issue) => {
    const search = searchTerm.toLowerCase();

    return (
      (
        (issue.title || "").toLowerCase().includes(search) ||
        (issue.description || "").toLowerCase().includes(search)
      ) &&
      (statusFilter === "ALL" ||
        issue.status === statusFilter) &&
      (priorityFilter === "ALL" ||
        issue.priority === priorityFilter)
    );
  });

  const openPercent = percentage(openCount);
  const progressPercent = percentage(progressCount);
const resolvedPercent = percentage(resolvedCount);

  const highPercent = percentage(highCount);
  const mediumPercent = percentage(mediumCount);

  const statusChart = total
  ? `conic-gradient(
      #3b82f6 0% ${openPercent}%,
      #f59e0b ${openPercent}% ${openPercent + progressPercent}%,
      #10b981 ${openPercent + progressPercent}% 100%
    )`
  : "#e2e8f0";

  const priorityChart = total
    ? `conic-gradient(
        #ef4444 0% ${highPercent}%,
        #f59e0b ${highPercent}% ${highPercent + mediumPercent}%,
        #10b981 ${highPercent + mediumPercent}% 100%
      )`
    : "#e2e8f0";

  return (
    <div className="app">

      {/* Sidebar */}

      <aside className="sidebar">

        <h2 className="brand">
          Campus<span>Desk</span>
        </h2>

        <p className="sidebar-label">MAIN MENU</p>

        <button
          className={`nav-item ${
            activePage === "Dashboard" ? "active" : ""
          }`}
          onClick={() => setActivePage("Dashboard")}
        >
          ▦ &nbsp; Dashboard
        </button>

        <button
          className={`nav-item ${
            activePage === "All Issues" ? "active" : ""
          }`}
          onClick={() => setActivePage("All Issues")}
        >
          ▤ &nbsp; All Issues
        </button>

        <button
          className={`nav-item ${
            activePage === "Report Issue" ? "active" : ""
          }`}
          onClick={() => setActivePage("Report Issue")}
        >
          ＋ &nbsp; Report Issue
        </button>

        <div className="sidebar-bottom">
          🎓 Campus Issue Management
        </div>

      </aside>

      {/* Main Content */}

      <main className="main">

      {notification && (
  <div className="toast-notification" role="status">
    <span>✓</span>
    {notification}
  </div>
)}

        <header className="topbar">

          <div>
            <p className="greeting">
              CAMPUSDESK MANAGEMENT
            </p>

            <h1>{activePage}</h1>
          </div>

          <div className="admin">
            👤 Admin
          </div>

        </header>

        {error && <p className="error">{error}</p>}

        {/* Dashboard */}

        {activePage === "Dashboard" && (
          <>
            <section className="welcome">

              <div>
                <p className="welcome-label">
                  CAMPUS MANAGEMENT
                </p>

                <h2>Welcome to CampusDesk</h2>

                <p>
                  Report, track and manage campus issues
                  from one smart dashboard.
                </p>
              </div>

              <span className="welcome-icon">🏫</span>

            </section>

            {/* Statistics */}

            <section className="stats">

              <div className="stat-card total-card">
                <div className="stat-icon">📋</div>
                <p>Total Issues</p>
                <h2>{total}</h2>
              </div>

              <div className="stat-card open-card">
                <div className="stat-icon">🔵</div>
                <p>Open Issues</p>
                <h2>{openCount}</h2>
              </div>

              <div className="stat-card progress-card">
                <div className="stat-icon">⏳</div>
                <p>In Progress</p>
                <h2>{progressCount}</h2>
              </div>

              <div className="stat-card resolved-card">
                <div className="stat-icon">✓</div>
                <p>Resolved</p>
                <h2>{resolvedCount}</h2>
              </div>

              <div className="stat-card high-card">
                <div className="stat-icon">🚨</div>
                <p>High Priority</p>
                <h2>{highCount}</h2>
              </div>

            </section>

            {/* Analytics */}

            <section className="analytics-grid">

              <div className="panel chart-panel">

                <h2>Issue Status</h2>

                <p className="muted">
                  Current issue distribution
                </p>

                <div
                  className="donut-chart"
                  style={{ background: statusChart }}
                >
                  <div className="donut-center">
                    <strong>{total}</strong>
                    <span>Total</span>
                  </div>
                </div>

                <div className="chart-legend">

                  <div>
                    <span className="dot blue"></span>
                    Open
                    <b>{openCount}</b>
                  </div>

                  <div>
                    <span className="dot orange"></span>
                    In Progress
                    <b>{progressCount}</b>
                  </div>

                  <div>
  <span className="dot green"></span>
  Resolved
  <b>{resolvedCount}</b>
</div>

                </div>

              </div>

              <div className="panel chart-panel">

                <h2>Priority Analytics</h2>

                <p className="muted">
                  Issues by priority level
                </p>

                <div
                  className="donut-chart"
                  style={{ background: priorityChart }}
                >
                  <div className="donut-center">
                    <strong>{total}</strong>
                    <span>Issues</span>
                  </div>
                </div>

                <div className="chart-legend">

                  <div>
                    <span className="dot red"></span>
                    High
                    <b>{highCount}</b>
                  </div>

                  <div>
                    <span className="dot orange"></span>
                    Medium
                    <b>{mediumCount}</b>
                  </div>

                  <div>
                    <span className="dot green"></span>
                    Low
                    <b>{lowCount}</b>
                  </div>

                </div>

              </div>

            </section>

            {/* Priority Progress Bars */}

            <section className="panel">

              <h2>Priority Breakdown</h2>

              <p className="muted">
                Overview of reported issues
              </p>

              {[
                { name: "High", count: highCount, color: "#ef4444" },
                { name: "Medium", count: mediumCount, color: "#f59e0b" },
                { name: "Low", count: lowCount, color: "#10b981" },
              ].map((item) => (
                <div className="bar-row" key={item.name}>

                  <div className="bar-label">
                    <span>{item.name} Priority</span>
                    <strong>{item.count}</strong>
                  </div>

                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${percentage(item.count)}%`,
                        background: item.color,
                      }}
                    />
                  </div>

                </div>
              ))}

            </section>

          </>
        )}

        {/* Report Issue Form */}

        {activePage === "Report Issue" && (
          <section className="panel">

            <h2>Report a New Issue</h2>

            <p className="muted">
              Enter the details of the campus issue.
            </p>

            <form onSubmit={handleSubmit}>

              <label>Issue Title</label>

              <input
                value={form.title}
                placeholder="Enter issue title"
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                required
              />

              <label>Description</label>

              <textarea
                value={form.description}
                placeholder="Describe the issue..."
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
                required
              />

              <label>Status</label>

              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
              </select>

              <label>Priority</label>

              <select
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value })
                }
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>

              <button type="submit" className="submit-btn">
                ＋ Submit Issue
              </button>

            </form>

          </section>
        )}

        {/* Recent Issues and All Issues */}

        {(activePage === "Dashboard" ||
          activePage === "All Issues") && (

          <section className="panel issues-panel">

            <div className="panel-heading">

              <div>
                <h2>
                  {activePage === "Dashboard"
                    ? "Recent Issues"
                    : "All Reported Issues"}
                </h2>

                <p className="muted">
                  Manage and track campus complaints
                </p>
              </div>

              <button
                className="refresh"
                onClick={fetchIssues}
              >
                ↻ Refresh
              </button>

            </div>

            <div className="filters">

              <input
                placeholder="Search issues..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Status</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="ALL">All Priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>

            </div>

            {loading ? (
              <p className="muted">Loading issues...</p>
            ) : filteredIssues.length === 0 ? (
              <p className="empty">No matching issues found.</p>
            ) : (

              <div className="issue-list">

                {filteredIssues.map((issue) => (

                  <div className="issue-card" key={issue.id}>

                    <div className="issue-top">

                      <h3>{issue.title}</h3>

                      <span
                        className={`priority ${(issue.priority || "MEDIUM").toLowerCase()}`}
                      >
                        {issue.priority}
                      </span>

                    </div>

                    <details className="issue-details">
  <summary>View Issue Details</summary>

  <div className="details-content">
    <p><strong>Issue ID:</strong> #{issue.id}</p>
    <p><strong>Title:</strong> {issue.title}</p>
    <p><strong>Description:</strong> {issue.description}</p>
    <p><strong>Status:</strong> {issue.status.replace("_", " ")}</p>
    <p><strong>Priority:</strong> {issue.priority}</p>
  </div>
</details>

                    <div className="issue-bottom">

                      <span
                        className={`status ${(issue.status || "OPEN").toLowerCase()}`}
                      >
                        {(issue.status || "OPEN").replace("_", " ")}
                      </span>

                      <div className="actions">

                        <button
                          onClick={() => updateStatus(issue)}
                        >
                          Update
                        </button>

                        <button
                          className="delete"
                          onClick={() => deleteIssue(issue.id)}
                        >
                          Delete
                        </button>

                      </div>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </section>
        )}

      </main>

    </div>
  );
}

export default App;
