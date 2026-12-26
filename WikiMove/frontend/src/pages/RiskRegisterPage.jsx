import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';

export function RiskRegisterPage() {
  const [risks, setRisks] = useState([]);
  const [issues, setIssues] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [expandedRiskId, setExpandedRiskId] = useState(null);
  const [newIssue, setNewIssue] = useState({ issueCode: '', title: '', description: '', severity: 'MEDIUM', ownerRole: 'Project Manager' });
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await api.risks();
      setRisks(res.risks);
      setIssues(res.issues);
      setMilestones(res.fallbackMilestones);
      if (!expandedRiskId && res.risks.length > 0) setExpandedRiskId(res.risks[0].id);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleMilestoneStatus = async (m, status) => {
    try {
      await api.updateFallbackMilestone(m.id, { status });
      setMsg(`Fallback milestone ${m.code} updated to ${status}.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateIssue = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.createIssue(newIssue);
      setShowIssueForm(false);
      setNewIssue({ issueCode: '', title: '', description: '', severity: 'MEDIUM', ownerRole: 'Project Manager' });
      setMsg('New issue logged in the Issue Log.');
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateIssueStatus = async (issue, status) => {
    try {
      await api.updateIssue(issue.id, { status });
      setMsg(`Issue ${issue.issue_code} updated to ${status}.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      {error && <div className="banner banner-danger">{error}</div>}
      {msg && <div className="banner" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', color: '#14532d' }}>{msg}</div>}

      {/* Exposure-Ranked Risk Register */}
      <div className="card mb-4">
        <div className="card-header">
          <h3 className="card-title">Risk Register — Ranked by Exposure (Probability × Impact)</h3>
          <span className="text-xs text-muted">Top 3 Risks include full RMMM Plans</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Code</th>
                <th>Risk Description</th>
                <th>P</th>
                <th>I</th>
                <th>Exposure</th>
                <th>Owner Role</th>
                <th>Status</th>
                <th>RMMM</th>
              </tr>
            </thead>
            <tbody>
              {risks.map((r) => (
                <React.Fragment key={r.id}>
                  <tr>
                    <td className="mono font-semibold">#{r.priority_rank}</td>
                    <td className="mono text-xs">{r.risk_code}</td>
                    <td>
                      <div className="font-semibold">{r.title}</div>
                      <div className="text-xs text-muted">{r.description}</div>
                    </td>
                    <td className="mono">{r.probability}</td>
                    <td className="mono">{r.impact}</td>
                    <td>
                      <StatusBadge value={r.exposure >= 3.5 ? 'CRITICAL' : r.exposure >= 3.0 ? 'HIGH' : 'MEDIUM'} label={String(r.exposure)} />
                    </td>
                    <td className="text-xs">{r.owner_role}</td>
                    <td><StatusBadge value={r.status} /></td>
                    <td>
                      <button className="btn btn-sm" onClick={() => setExpandedRiskId(expandedRiskId === r.id ? null : r.id)}>
                        {expandedRiskId === r.id ? 'Hide RMMM' : 'View RMMM'}
                      </button>
                    </td>
                  </tr>
                  {expandedRiskId === r.id && (
                    <tr>
                      <td colSpan={9} style={{ background: '#f8fafc', padding: 14 }}>
                        <div className="grid grid-3 gap-3 text-xs">
                          <div>
                            <strong>Mitigation (M1):</strong>
                            <div className="mt-2">{r.mitigation_plan}</div>
                          </div>
                          <div>
                            <strong>Monitoring (M2):</strong>
                            <div className="mt-2">{r.monitoring_plan}</div>
                          </div>
                          <div>
                            <strong>Management / Contingency (M3):</strong>
                            <div className="mt-2">{r.management_contingency}</div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Probability-Impact Matrix */}
      <div className="grid grid-2 mb-4">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Probability × Impact Matrix</h3>
          </div>
          <div className="text-xs text-muted mb-2">
            Case Study Risks plotted by Probability (0.0–1.0) vs Impact (1–10):
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '80px repeat(3, 1fr)', gap: 4, fontSize: 11.5 }}>
            <div className="font-semibold text-muted">P \ Impact</div>
            <div className="font-semibold text-center" style={{ background: '#f1f5f9', padding: 6 }}>Low (1–4)</div>
            <div className="font-semibold text-center" style={{ background: '#f1f5f9', padding: 6 }}>Med (5–7)</div>
            <div className="font-semibold text-center" style={{ background: '#f1f5f9', padding: 6 }}>High (8–10)</div>

            <div className="font-semibold" style={{ padding: 6 }}>High (&ge;0.6)</div>
            <div style={{ background: '#fffbeb', padding: 8, borderRadius: 4 }}>—</div>
            <div style={{ background: '#fef2f2', padding: 8, borderRadius: 4, border: '1px solid #fecaca' }}>
              <strong>#1 RISK-02 (4.2)</strong>
              <div>Teams do not review (0.6×7)</div>
            </div>
            <div style={{ background: '#fef2f2', padding: 8, borderRadius: 4 }}>—</div>

            <div className="font-semibold" style={{ padding: 6 }}>Med (0.4–0.5)</div>
            <div style={{ background: '#f0fdf4', padding: 8, borderRadius: 4, border: '1px solid #bbf7d0' }}>
              <strong>#4 RISK-03 (2.0)</strong>
              <div>Broken links (0.5×4)</div>
            </div>
            <div style={{ background: '#fffbeb', padding: 8, borderRadius: 4, border: '1px solid #fde68a' }}>
              <strong>#3 RISK-04 (3.0)</strong>
              <div>No owner after (0.5×6)</div>
            </div>
            <div style={{ background: '#fef2f2', padding: 8, borderRadius: 4, border: '1px solid #fecaca' }}>
              <strong>#2 RISK-01 (3.6)</strong>
              <div>Licence expiry (0.4×9)</div>
            </div>
          </div>
        </div>

        {/* Licence-Expiry Fallback Milestones */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Licence-Expiry Fallback Readiness</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Wk</th>
                  <th>Milestone</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {milestones.map((m) => (
                  <tr key={m.id}>
                    <td className="mono text-xs">W{m.due_week}</td>
                    <td>
                      <div className="font-semibold text-xs">{m.code}: {m.title}</div>
                      <div className="text-xs text-muted">{m.owner_role}</div>
                    </td>
                    <td>
                      <select
                        className="select"
                        style={{ width: 130, fontSize: 12, padding: '3px 6px' }}
                        value={m.status}
                        onChange={(e) => handleMilestoneStatus(m, e.target.value)}
                      >
                        <option value="NOT_STARTED">NOT_STARTED</option>
                        <option value="IN_PROGRESS">IN_PROGRESS</option>
                        <option value="COMPLETED">COMPLETED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Separate Issue Log */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Separate Issue Log (Problems Already Occurred)</h3>
            <div className="text-xs text-muted">Strictly separated from future uncertain risks.</div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => setShowIssueForm(!showIssueForm)}>
            {showIssueForm ? 'Cancel' : 'Log New Issue'}
          </button>
        </div>

        {showIssueForm && (
          <form onSubmit={handleCreateIssue} className="grid grid-4 gap-2 mb-3" style={{ background: '#f8fafc', padding: 12, borderRadius: 6 }}>
            <input className="input" placeholder="Code (e.g. ISS-04)" value={newIssue.issueCode} onChange={(e) => setNewIssue({ ...newIssue, issueCode: e.target.value })} required />
            <input className="input" placeholder="Title" value={newIssue.title} onChange={(e) => setNewIssue({ ...newIssue, title: e.target.value })} required />
            <select className="select" value={newIssue.severity} onChange={(e) => setNewIssue({ ...newIssue, severity: e.target.value })}>
              <option value="CRITICAL">CRITICAL</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
            <input className="input" placeholder="Owner Role" value={newIssue.ownerRole} onChange={(e) => setNewIssue({ ...newIssue, ownerRole: e.target.value })} required />
            <input className="input" style={{ gridColumn: 'span 3' }} placeholder="Issue description..." value={newIssue.description} onChange={(e) => setNewIssue({ ...newIssue, description: e.target.value })} required />
            <button className="btn btn-primary" type="submit">Save Issue</button>
          </form>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Severity</th>
                <th>Issue Description</th>
                <th>Owner Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((iss) => (
                <tr key={iss.id}>
                  <td className="mono text-xs">{iss.issue_code}</td>
                  <td><StatusBadge value={iss.severity} /></td>
                  <td>
                    <div className="font-semibold">{iss.title}</div>
                    <div className="text-xs text-muted">{iss.description}</div>
                    {iss.resolution_notes && <div className="text-xs mt-2">Action: {iss.resolution_notes}</div>}
                  </td>
                  <td className="text-xs">{iss.owner_role}</td>
                  <td>
                    <select
                      className="select"
                      style={{ width: 130, fontSize: 12, padding: '3px 6px' }}
                      value={iss.status}
                      onChange={(e) => handleUpdateIssueStatus(iss, e.target.value)}
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
