import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';

export function MigrationCentrePage() {
  const [approvedPages, setApprovedPages] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [targetStore, setTargetStore] = useState([]);
  const [health, setHealth] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setError('');
    try {
      const [pRes, jRes, tRes, hRes] = await Promise.all([
        api.pages({ status: 'Approved Keep', limit: 100 }),
        api.migrationJobs(),
        api.targetStore(),
        api.adapterHealth(),
      ]);
      setApprovedPages(pRes.items);
      setJobs(jRes.items);
      setTargetStore(tRes.items);
      setHealth(hRes);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleQueueOne = async (pageId) => {
    setError('');
    setMsg('');
    try {
      await api.queuePage(pageId);
      setMsg(`Page #${pageId} queued for migration.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleQueueAll = async () => {
    setError('');
    setMsg('');
    try {
      const res = await api.queueApproved();
      setMsg(`Queued ${res.queuedCount} Approved Keep pages for migration.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRunJob = async (jobId, simulateFailure = false) => {
    setError('');
    setMsg('');
    try {
      const res = await api.runJob(jobId, simulateFailure);
      setMsg(`Job #${jobId} finished with status '${res.job.status}'.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRunAllQueued = async () => {
    setError('');
    setMsg('');
    try {
      const res = await api.runQueuedJobs();
      setMsg(`Executed ${res.processedCount} queued migration jobs.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      {health && (
        <div className="banner banner-info">
          <div>
            <strong>Configured Migration Adapter:</strong> <span className="mono">{health.adapter}</span> ({health.mode}) — {health.note}
          </div>
        </div>
      )}

      {error && <div className="banner banner-danger">{error}</div>}
      {msg && <div className="banner" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', color: '#14532d' }}>{msg}</div>}

      <div className="grid grid-2 mb-4">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">FR-07 Gate: Approved Keep Eligible ({approvedPages.length})</h3>
            <button className="btn btn-primary btn-sm" onClick={handleQueueAll} disabled={approvedPages.length === 0}>
              Queue All Approved Keep
            </button>
          </div>
          <div className="table-wrap" style={{ maxHeight: 300, overflowY: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Owner</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {approvedPages.map((p) => (
                  <tr key={p.id}>
                    <td className="mono text-xs">{p.external_page_id}</td>
                    <td className="text-xs font-semibold">{p.title}</td>
                    <td className="text-xs">{p.owner_name || 'Unassigned'}</td>
                    <td>
                      <button className="btn btn-sm" onClick={() => handleQueueOne(p.id)}>
                        Queue
                      </button>
                    </td>
                  </tr>
                ))}
                {approvedPages.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-muted text-xs">No unqueued Approved Keep pages waiting.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">FR-08 Migration Jobs ({jobs.length})</h3>
            <button className="btn btn-success btn-sm" onClick={handleRunAllQueued}>
              Run All Queued Jobs
            </button>
          </div>
          <div className="table-wrap" style={{ maxHeight: 300, overflowY: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Page</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((j) => (
                  <tr key={j.id}>
                    <td className="mono text-xs">#{j.id} (try {j.attempt_count})</td>
                    <td>
                      <div className="text-xs font-semibold">{j.title}</div>
                      {j.error_message && <div className="text-xs" style={{ color: '#b91c1c' }}>{j.error_message}</div>}
                      {j.target_url && <div className="mono text-xs" style={{ color: '#15803d' }}>{j.target_url}</div>}
                    </td>
                    <td><StatusBadge value={j.status} /></td>
                    <td>
                      <div className="flex gap-2">
                        {['QUEUED', 'FAILED'].includes(j.status) && (
                          <>
                            <button className="btn btn-primary btn-sm" onClick={() => handleRunJob(j.id, false)}>
                              Run
                            </button>
                            <button className="btn btn-sm" onClick={() => handleRunJob(j.id, true)} title="Test failure/retry path">
                              Sim Fail
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Migrated Target Platform Store ({targetStore.length} pages persisted)</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Target ID</th>
                <th>Title</th>
                <th>New Platform URL</th>
                <th>Migrated At</th>
              </tr>
            </thead>
            <tbody>
              {targetStore.slice(0, 25).map((item) => (
                <tr key={item.id}>
                  <td className="mono text-xs">{item.target_external_id}</td>
                  <td className="font-semibold text-xs">{item.title}</td>
                  <td className="mono text-xs" style={{ color: '#15803d' }}>{item.target_url}</td>
                  <td className="mono text-xs text-muted">{item.migrated_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
