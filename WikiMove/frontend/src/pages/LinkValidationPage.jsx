import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';

export function LinkValidationPage() {
  const [links, setLinks] = useState([]);
  const [summary, setSummary] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [repairTarget, setRepairTarget] = useState(null);
  const [mappedUrl, setMappedUrl] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setError('');
    try {
      const res = await api.links(statusFilter ? { status: statusFilter } : {});
      setLinks(res.items);
      setSummary(res.summary);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const handleScan = async () => {
    setError('');
    setMsg('');
    try {
      const res = await api.scanLinks();
      setMsg(`Link scan completed: checked ${res.checkedCount} links (${res.brokenCount} broken, ${res.redirectedCount} redirected).`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRepairSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.repairLink(repairTarget.id, { mappedNewUrl: mappedUrl, status: 'REDIRECTED' });
      setMsg(`Link #${repairTarget.id} mapped to ${mappedUrl}.`);
      setRepairTarget(null);
      setMappedUrl('');
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      {error && <div className="banner banner-danger">{error}</div>}
      {msg && <div className="banner" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', color: '#14532d' }}>{msg}</div>}

      {summary && (
        <div className="grid grid-4 mb-4">
          <div className="card">
            <div className="kpi-label">Total Internal Links</div>
            <div className="kpi-value">{summary.total}</div>
          </div>
          <div className="card">
            <div className="kpi-label">Valid Links</div>
            <div className="kpi-value" style={{ color: '#15803d' }}>{summary.valid_count}</div>
          </div>
          <div className="card">
            <div className="kpi-label">Redirected (Old → New Map)</div>
            <div className="kpi-value" style={{ color: '#0369a1' }}>{summary.redirected_count}</div>
          </div>
          <div className="card">
            <div className="kpi-label">Broken Links (NFR-01 Target: 0)</div>
            <div className="kpi-value" style={{ color: summary.broken_count > 0 ? '#b91c1c' : '#15803d' }}>
              {summary.broken_count}
            </div>
          </div>
        </div>
      )}

      <div className="card mb-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">Link Status:</span>
            <select className="select" style={{ width: 200 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Links</option>
              <option value="BROKEN">Broken Only</option>
              <option value="REDIRECTED">Redirected Only</option>
              <option value="VALID">Valid Only</option>
              <option value="PENDING">Pending Only</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={handleScan}>
            Run Full Link Scan (FR-09)
          </button>
        </div>
      </div>

      {repairTarget && (
        <div className="card mb-4" style={{ borderColor: '#2563eb' }}>
          <h4 style={{ margin: '0 0 8px' }}>Repair Broken Link #{repairTarget.id}</h4>
          <div className="mono text-xs text-muted mb-2">Source: {repairTarget.source_title} → Raw: {repairTarget.raw_href}</div>
          <form onSubmit={handleRepairSubmit} className="flex gap-2">
            <input
              className="input"
              placeholder="https://knowledge.company.local/wiki/..."
              value={mappedUrl}
              onChange={(e) => setMappedUrl(e.target.value)}
              required
            />
            <button className="btn btn-primary" type="submit">Save Redirect Map</button>
            <button className="btn" type="button" onClick={() => setRepairTarget(null)}>Cancel</button>
          </form>
        </div>
      )}

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Source Page</th>
                <th>Old / Raw URL</th>
                <th>Target Status</th>
                <th>Mapped New URL</th>
                <th>Link Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {links.map((l) => (
                <tr key={l.id}>
                  <td className="text-xs font-semibold">{l.source_title}</td>
                  <td className="mono text-xs">{l.raw_href}</td>
                  <td className="text-xs">{l.target_status || 'Unresolved'}</td>
                  <td className="mono text-xs" style={{ color: '#0369a1' }}>{l.mapped_new_url || '—'}</td>
                  <td><StatusBadge value={l.status} /></td>
                  <td>
                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        setRepairTarget(l);
                        setMappedUrl(l.mapped_new_url || l.target_new_url || 'https://knowledge.company.local/wiki/repaired');
                      }}
                    >
                      Map / Repair
                    </button>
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
