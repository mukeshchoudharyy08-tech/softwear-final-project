import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';

export function TeamManagementPage() {
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [pages, setPages] = useState([]);
  const [selectedPageId, setSelectedPageId] = useState('');
  const [assignForm, setAssignForm] = useState({ teamId: '', ownerId: '', backupOwnerId: '', reason: 'Team & permanent owner assignment' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadAll = async () => {
    try {
      const [tRes, uRes, pRes] = await Promise.all([api.teams(), api.users(), api.pages({ limit: 150 })]);
      setTeams(tRes.items);
      setUsers(uRes.items);
      setPages(pRes.items);
      if (!selectedPageId && pRes.items.length > 0) {
        const first = pRes.items[0];
        setSelectedPageId(String(first.id));
        setAssignForm({
          teamId: first.team_id ? String(first.team_id) : '',
          ownerId: first.owner_id ? String(first.owner_id) : '',
          backupOwnerId: first.backup_owner_id ? String(first.backup_owner_id) : '',
          reason: 'Team & permanent owner assignment',
        });
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSelectPage = (idStr) => {
    setSelectedPageId(idStr);
    const p = pages.find((x) => String(x.id) === idStr);
    if (p) {
      setAssignForm({
        teamId: p.team_id ? String(p.team_id) : '',
        ownerId: p.owner_id ? String(p.owner_id) : '',
        backupOwnerId: p.backup_owner_id ? String(p.backup_owner_id) : '',
        reason: 'Reassignment & permanent ownership tracking',
      });
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await api.assignOwnership(Number(selectedPageId), {
        teamId: assignForm.teamId ? Number(assignForm.teamId) : null,
        ownerId: assignForm.ownerId ? Number(assignForm.ownerId) : null,
        backupOwnerId: assignForm.backupOwnerId ? Number(assignForm.backupOwnerId) : null,
        reason: assignForm.reason,
      });
      setMsg('Ownership and team assignment saved with audit & history record.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      {error && <div className="banner banner-danger">{error}</div>}
      {msg && <div className="banner" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', color: '#14532d' }}>{msg}</div>}

      <div className="card mb-4">
        <div className="card-header">
          <h3 className="card-title">Assign / Reassign Team &amp; Permanent Ownership (FR-04 &amp; FR-11)</h3>
        </div>
        <form onSubmit={handleAssign} className="grid grid-4 gap-2">
          <div>
            <label className="text-xs font-semibold">Wiki Page</label>
            <select className="select mt-2" value={selectedPageId} onChange={(e) => handleSelectPage(e.target.value)}>
              {pages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.external_page_id} — {p.title.slice(0, 42)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold">Engineering Team</label>
            <select className="select mt-2" value={assignForm.teamId} onChange={(e) => setAssignForm({ ...assignForm, teamId: e.target.value })}>
              <option value="">Unassigned</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>{t.code} ({t.weekly_capacity_days} pd/wk)</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold">Permanent Primary Owner</label>
            <select className="select mt-2" value={assignForm.ownerId} onChange={(e) => setAssignForm({ ...assignForm, ownerId: e.target.value })}>
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.full_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold">Backup Owner</label>
            <select className="select mt-2" value={assignForm.backupOwnerId} onChange={(e) => setAssignForm({ ...assignForm, backupOwnerId: e.target.value })}>
              <option value="">None</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.full_name}</option>
              ))}
            </select>
          </div>
          <div style={{ gridColumn: 'span 3' }}>
            <input
              className="input"
              placeholder="Assignment reason..."
              value={assignForm.reason}
              onChange={(e) => setAssignForm({ ...assignForm, reason: e.target.value })}
            />
          </div>
          <div>
            <button className="btn btn-primary" type="submit" style={{ width: '100%' }}>
              Update Ownership
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">12 Engineering Teams — Capacity (1 person-day/week each) &amp; Workload</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Team Name</th>
                <th>Lead Reviewer</th>
                <th>Capacity</th>
                <th>Assigned</th>
                <th>Pending</th>
                <th>Reviewed</th>
                <th>Kept</th>
                <th>Migrated</th>
                <th>Unowned</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((t) => (
                <tr key={t.id}>
                  <td className="mono font-semibold">{t.code}</td>
                  <td>{t.name}</td>
                  <td className="text-xs">{t.lead_name || 'Unassigned'}</td>
                  <td className="mono text-xs">{t.weekly_capacity_days} pd/wk</td>
                  <td className="mono">{t.total_pages}</td>
                  <td className="mono">{t.pending_pages}</td>
                  <td className="mono">{t.reviewed_pages}</td>
                  <td className="mono">{t.kept_pages}</td>
                  <td className="mono">{t.migrated_pages}</td>
                  <td>
                    {t.unowned_pages > 0 ? <StatusBadge value="CRITICAL" label={String(t.unowned_pages)} /> : <span className="mono text-muted">0</span>}
                  </td>
                  <td style={{ minWidth: 110 }}>
                    <div className="text-xs mono">{t.progress_pct}%</div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${t.progress_pct}%` }} />
                    </div>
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
