import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';

export function ReviewQueuePage() {
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setError('');
    try {
      const res = await api.triageQueue(statusFilter ? { status: statusFilter } : {});
      setItems(res.items);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const handleReviewDecision = async (decisionId, outcome) => {
    setError('');
    setMsg('');
    try {
      await api.reviewDecision(decisionId, { outcome, comments: `${outcome} in Review Queue.` });
      setMsg(`Decision #${decisionId} marked ${outcome}.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleExecuteDisposition = async (pageId) => {
    setError('');
    setMsg('');
    try {
      const res = await api.executeDisposition(pageId);
      setMsg(`Disposition executed: page #${pageId} is now '${res.page.status}'.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      {error && <div className="banner banner-danger">{error}</div>}
      {msg && <div className="banner" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', color: '#14532d' }}>{msg}</div>}

      <div className="card mb-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">Filter Queue Status:</span>
            <select className="select" style={{ width: 220 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Review &amp; Disposition States</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Under Review">Under Review</option>
              <option value="Needs Re-review">Needs Re-review</option>
              <option value="Approved Archive">Approved Archive</option>
              <option value="Approved Delete">Approved Delete</option>
            </select>
          </div>
          <span className="text-xs text-muted">{items.length} pages in queue</span>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Team / Owner</th>
                <th>Page Status</th>
                <th>Latest Decision</th>
                <th>Approval</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id}>
                  <td className="mono text-xs">{p.external_page_id}</td>
                  <td>
                    <div className="font-semibold">{p.title}</div>
                    {p.latest_rationale && <div className="text-xs text-muted">{p.latest_rationale}</div>}
                  </td>
                  <td className="text-xs">
                    <strong>{p.team_code || 'Unassigned'}</strong>
                    <div className="text-muted">{p.owner_name || 'No Owner'}</div>
                  </td>
                  <td><StatusBadge value={p.status} /></td>
                  <td className="mono text-xs">{p.latest_decision || '—'}</td>
                  <td>{p.latest_approval_status ? <StatusBadge value={p.latest_approval_status} /> : '—'}</td>
                  <td>
                    <div className="flex gap-2">
                      {p.latest_decision_id && p.latest_approval_status === 'PENDING' && (
                        <>
                          <button className="btn btn-success btn-sm" onClick={() => handleReviewDecision(p.latest_decision_id, 'APPROVED')}>
                            Approve
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleReviewDecision(p.latest_decision_id, 'REJECTED')}>
                            Reject
                          </button>
                        </>
                      )}
                      {['Approved Archive', 'Approved Delete'].includes(p.status) && (
                        <button className="btn btn-primary btn-sm" onClick={() => handleExecuteDisposition(p.id)}>
                          {p.status === 'Approved Archive' ? 'Execute Archive' : 'Execute Delete'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-muted" style={{ textAlign: 'center', padding: 24 }}>
                    Review queue is empty for the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
