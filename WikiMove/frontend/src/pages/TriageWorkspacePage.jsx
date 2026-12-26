import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';

export function TriageWorkspacePage({ initialPageId }) {
  const [queue, setQueue] = useState([]);
  const [rules, setRules] = useState([]);
  const [selectedId, setSelectedId] = useState(initialPageId || null);
  const [pageDetail, setPageDetail] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [form, setForm] = useState({
    decision: 'KEEP',
    rationale: '',
    isUseful: true,
    hasHistoricalValue: false,
    isDuplicateOrObsolete: false,
    legalRetentionRequired: false,
    autoApprove: true,
  });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadQueueAndRules = async () => {
    try {
      const [qRes, rRes] = await Promise.all([api.triageQueue(), api.triageRules()]);
      setQueue(qRes.items);
      setRules(rRes.items);
      if (!selectedId && qRes.items.length > 0) {
        setSelectedId(qRes.items[0].id);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const loadSelected = async (id) => {
    if (!id) return;
    try {
      const [pRes, recRes] = await Promise.all([api.pageDetail(id), api.triageRecommend(id)]);
      setPageDetail(pRes.page);
      setRecommendation(recRes);
      setForm({
        decision: recRes.recommendation === 'MANUAL_REVIEW' ? 'KEEP' : recRes.recommendation,
        rationale: recRes.rationale || '',
        isUseful: pRes.page.is_useful === null ? true : Boolean(pRes.page.is_useful),
        hasHistoricalValue: Boolean(pRes.page.has_historical_value),
        isDuplicateOrObsolete: Boolean(pRes.page.is_duplicate_or_obsolete),
        legalRetentionRequired: Boolean(pRes.page.legal_retention_required),
        autoApprove: true,
      });
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadQueueAndRules();
  }, []);

  useEffect(() => {
    if (initialPageId) setSelectedId(initialPageId);
  }, [initialPageId]);

  useEffect(() => {
    if (selectedId) loadSelected(selectedId);
  }, [selectedId]);

  const handleStartReview = async () => {
    setError('');
    try {
      await api.startReview(selectedId);
      await loadSelected(selectedId);
      await loadQueueAndRules();
      setMsg('Page moved to Under Review.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmitDecision = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const res = await api.submitTriage(selectedId, form);
      setMsg(`Decision '${form.decision}' recorded. Page status is now '${res.page.status}'.`);
      await loadQueueAndRules();
      await loadSelected(selectedId);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="banner banner-info">
        <div>
          <strong>FR-05 Triage Policy Safeguard:</strong> Age alone NEVER triggers deletion. Deletion requires explicit
          confirmation that the page is not useful, has no historical value, has no legal retention, and is duplicate or obsolete.
        </div>
      </div>

      {error && <div className="banner banner-danger">{error}</div>}
      {msg && (
        <div className="banner" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', color: '#14532d' }}>
          {msg}
        </div>
      )}

      <div className="grid grid-2 mb-4" style={{ gridTemplateColumns: '1fr 1.4fr' }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Pages Pending Triage ({queue.length})</h3>
          </div>
          <div style={{ maxHeight: 520, overflowY: 'auto' }}>
            {queue.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                style={{
                  padding: '10px 12px',
                  borderRadius: 6,
                  marginBottom: 6,
                  cursor: 'pointer',
                  border: selectedId === item.id ? '1px solid #2563eb' : '1px solid #e2e8f0',
                  background: selectedId === item.id ? '#eff6ff' : '#ffffff',
                }}
              >
                <div className="flex justify-between items-center">
                  <span className="mono text-xs">{item.external_page_id}</span>
                  <StatusBadge value={item.status} />
                </div>
                <div className="font-semibold text-sm mt-2">{item.title}</div>
                <div className="text-xs text-muted">
                  {item.team_code || 'No Team'} · {item.owner_name || 'No Owner'}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          {pageDetail ? (
            <>
              <div className="flex justify-between items-center mb-3">
                <div>
                  <span className="mono text-xs text-muted">{pageDetail.external_page_id}</span>
                  <h3 style={{ margin: '2px 0 0', fontSize: 16 }}>{pageDetail.title}</h3>
                </div>
                <StatusBadge value={pageDetail.status} />
              </div>

              <div className="mb-3" style={{ background: '#f8fafc', padding: 10, borderRadius: 6, border: '1px solid #e2e8f0' }}>
                <div className="text-xs text-muted">
                  Updated: <span className="mono">{pageDetail.last_updated_at || 'MISSING'}</span> ·
                  Date Status: <strong>{pageDetail.date_status}</strong> ·
                  Threshold: {pageDetail.thresholdDays} days
                </div>
                <div className="text-sm mt-2">{pageDetail.content}</div>
              </div>

              {recommendation && (
                <div className="banner banner-warning" style={{ marginBottom: 12 }}>
                  <div>
                    <strong>Decision Table Recommendation ({recommendation.ruleCode}): {recommendation.recommendation}</strong>
                    <div className="text-xs mt-2">{recommendation.rationale}</div>
                  </div>
                </div>
              )}

              <div className="flex gap-2 mb-3">
                {['Imported', 'Pending Review', 'Needs Re-review'].includes(pageDetail.status) && (
                  <button type="button" className="btn btn-sm" onClick={handleStartReview}>
                    Start Review (Mark Under Review)
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmitDecision} className="grid gap-3">
                <div className="grid grid-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.isUseful}
                      onChange={(e) => setForm({ ...form, isUseful: e.target.checked })}
                    />
                    Content is Useful / Active
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.hasHistoricalValue}
                      onChange={(e) => setForm({ ...form, hasHistoricalValue: e.target.checked })}
                    />
                    Has Historical / Audit Value
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.isDuplicateOrObsolete}
                      onChange={(e) => setForm({ ...form, isDuplicateOrObsolete: e.target.checked })}
                    />
                    Confirmed Duplicate or Obsolete
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.legalRetentionRequired}
                      onChange={(e) => setForm({ ...form, legalRetentionRequired: e.target.checked })}
                    />
                    Legal Retention Required
                  </label>
                </div>

                <div>
                  <label className="text-xs font-semibold">Triage Decision (FR-05)</label>
                  <div className="flex gap-2 mt-2">
                    {['KEEP', 'ARCHIVE', 'DELETE'].map((d) => (
                      <button
                        key={d}
                        type="button"
                        className={`btn ${form.decision === d ? 'btn-primary' : ''}`}
                        onClick={() => setForm({ ...form, decision: d })}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold">Decision Rationale (Required)</label>
                  <textarea
                    className="textarea mt-2"
                    rows={3}
                    value={form.rationale}
                    onChange={(e) => setForm({ ...form, rationale: e.target.value })}
                    required
                  />
                </div>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.autoApprove}
                    onChange={(e) => setForm({ ...form, autoApprove: e.target.checked })}
                  />
                  Approve immediately (enables Approved Keep to enter Migration Queue)
                </label>

                <div>
                  <button className="btn btn-primary" type="submit">
                    Submit Triage Decision
                  </button>
                </div>
              </form>
            </>
          ) : (
            <p className="text-muted">Select a page from the queue to inspect and triage.</p>
          )}
        </div>
      </div>

      {/* Configurable Triage Rules */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Configured Triage Policy Rules</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Rule Name</th>
                <th>Description</th>
                <th>Recommended Action</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rules.map((r) => (
                <tr key={r.id}>
                  <td className="mono">{r.rule_code}</td>
                  <td className="font-semibold">{r.name}</td>
                  <td className="text-xs">{r.description}</td>
                  <td><StatusBadge value={r.recommended_decision === 'KEEP' ? 'Approved Keep' : r.recommended_decision === 'ARCHIVE' ? 'Archived' : r.recommended_decision === 'DELETE' ? 'Deleted' : 'Needs Re-review'} label={r.recommended_decision} /></td>
                  <td>{r.is_active ? 'Active' : 'Disabled'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
