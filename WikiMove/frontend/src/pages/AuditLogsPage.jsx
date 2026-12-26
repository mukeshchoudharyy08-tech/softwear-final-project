import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';

export function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [moduleFilter, setModuleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await api.auditLogs({ module: moduleFilter, search, limit: 150 });
      setLogs(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, [moduleFilter, search]);

  return (
    <div>
      {error && <div className="banner banner-danger">{error}</div>}

      <div className="card mb-4">
        <div className="grid grid-3 gap-2">
          <input
            className="input"
            placeholder="Search actor, action, entity ID, details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="select" value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}>
            <option value="">All Modules</option>
            <option value="AUTH">AUTH</option>
            <option value="IMPORT">IMPORT</option>
            <option value="PAGES">PAGES</option>
            <option value="TEAMS">TEAMS</option>
            <option value="TRIAGE">TRIAGE</option>
            <option value="MIGRATION">MIGRATION</option>
            <option value="LINKS">LINKS</option>
            <option value="RISKS">RISKS</option>
            <option value="REPORTING">REPORTING</option>
            <option value="SETTINGS">SETTINGS</option>
          </select>
          <div className="flex items-center text-xs text-muted">Showing {logs.length} of {total} audit events</div>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Module</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="mono text-xs">#{l.id}</td>
                  <td className="mono text-xs">{l.created_at}</td>
                  <td className="text-xs">
                    <div>{l.actor_email}</div>
                    <div className="text-muted">{l.actor_role}</div>
                  </td>
                  <td><StatusBadge value="info" label={l.module} /></td>
                  <td className="mono text-xs font-semibold">{l.action}</td>
                  <td className="mono text-xs">{l.entity_type}{l.entity_id ? ` #${l.entity_id}` : ''}</td>
                  <td className="mono text-xs text-muted" style={{ maxWidth: 320, wordBreak: 'break-word' }}>
                    {l.details_json}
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
