import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { PageDetailModal } from '../components/PageDetailModal';

const STATUSES = [
  'Imported',
  'Pending Review',
  'Under Review',
  'Approved Keep',
  'Approved Archive',
  'Approved Delete',
  'Queued for Migration',
  'Migrating',
  'Migrated',
  'Migration Failed',
  'Archived',
  'Deleted',
  'Needs Re-review',
];

export function WikiPagesPage({ onNavigateToTriage }) {
  const [pages, setPages] = useState([]);
  const [total, setTotal] = useState(0);
  const [queryMs, setQueryMs] = useState(0);
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    teamId: '',
    ownerId: '',
    category: '',
    ageFilter: '',
    dataSource: '',
  });
  const [selectedPageId, setSelectedPageId] = useState(null);
  const [error, setError] = useState('');

  const loadMeta = async () => {
    try {
      const [tRes, uRes, cRes] = await Promise.all([api.teams(), api.users(), api.pageCategories()]);
      setTeams(tRes.items);
      setUsers(uRes.items);
      setCategories(cRes.items);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadPages = async () => {
    setError('');
    try {
      const res = await api.pages({ ...filters, limit: 100 });
      setPages(res.items);
      setTotal(res.total);
      setQueryMs(res.queryMs);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadMeta();
  }, []);

  useEffect(() => {
    loadPages();
  }, [filters]);

  return (
    <div>
      {error && <div className="banner banner-danger">{error}</div>}

      <div className="card mb-4">
        <div className="grid grid-4 gap-2">
          <input
            className="input"
            placeholder="Search title, content, URL, ID, tags..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <select className="select" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All Migration Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select className="select" value={filters.teamId} onChange={(e) => setFilters({ ...filters, teamId: e.target.value })}>
            <option value="">All 12 Engineering Teams</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>{t.code} — {t.name.replace(/^Engineering Team \d+ - /, '')}</option>
            ))}
          </select>
          <select className="select" value={filters.ownerId} onChange={(e) => setFilters({ ...filters, ownerId: e.target.value })}>
            <option value="">All Owners</option>
            <option value="UNASSIGNED">Unassigned Owner Only</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.full_name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-4 gap-2 mt-2">
          <select className="select" value={filters.ageFilter} onChange={(e) => setFilters({ ...filters, ageFilter: e.target.value })}>
            <option value="">All Page Ages</option>
            <option value="recent">Valid Recent (&lt; Threshold)</option>
            <option value="outdated">Valid Outdated (&ge; Threshold)</option>
            <option value="missing">Missing Last-Updated Date</option>
            <option value="invalid">Invalid Date</option>
          </select>
          <select className="select" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select className="select" value={filters.dataSource} onChange={(e) => setFilters({ ...filters, dataSource: e.target.value })}>
            <option value="">All Data Sources</option>
            <option value="SYNTHETIC_DEMO">Synthetic Demo</option>
            <option value="IMPORTED_CSV">Imported CSV</option>
            <option value="IMPORTED_JSON">Imported JSON</option>
          </select>
          <button
            className="btn"
            onClick={() =>
              setFilters({ search: '', status: '', teamId: '', ownerId: '', category: '', ageFilter: '', dataSource: '' })
            }
          >
            Reset Filters
          </button>
        </div>

        <div className="flex justify-between text-xs text-muted mt-3">
          <span>Showing {pages.length} of {total} matching pages</span>
          <span className="mono">Query time: {queryMs} ms (NFR-02 target &le; 2000 ms)</span>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title &amp; URL</th>
                <th>Team / Owner</th>
                <th>Category</th>
                <th>Last Updated</th>
                <th>Status</th>
                <th>Source</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((p) => (
                <tr key={p.id}>
                  <td className="mono text-xs">{p.external_page_id}</td>
                  <td>
                    <div className="font-semibold">
                      {p.title}{' '}
                      {p.is_critical ? <StatusBadge value="CRITICAL" label="Critical" /> : null}
                    </div>
                    <div className="mono text-xs text-muted">{p.old_url}</div>
                  </td>
                  <td>
                    <div className="text-xs font-semibold">{p.team_code || 'Unassigned'}</div>
                    <div className="text-xs text-muted">{p.owner_name || 'No Owner'}</div>
                  </td>
                  <td className="text-xs">{p.category}</td>
                  <td className="text-xs">
                    {p.date_status === 'VALID' ? (
                      <>
                        <span className="mono">{p.last_updated_at}</span>
                        <div className="text-muted">
                          {p.age_days}d ({p.is_outdated ? 'Outdated' : 'Recent'})
                        </div>
                      </>
                    ) : (
                      <StatusBadge value={p.date_status} />
                    )}
                  </td>
                  <td><StatusBadge value={p.status} /></td>
                  <td><StatusBadge value={p.data_source} /></td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-sm" onClick={() => setSelectedPageId(p.id)}>
                        Inspect
                      </button>
                      <button className="btn btn-primary btn-sm" onClick={() => onNavigateToTriage(p.id)}>
                        Triage
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {pages.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-muted" style={{ textAlign: 'center', padding: 24 }}>
                    No wiki pages match the active filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <PageDetailModal
        pageId={selectedPageId}
        onClose={() => setSelectedPageId(null)}
        onUpdated={loadPages}
        onNavigateToTriage={(id) => {
          setSelectedPageId(null);
          onNavigateToTriage(id);
        }}
      />
    </div>
  );
}
