import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';

const FRIENDLY_LABELS = {
  outdated_age_threshold_days: 'Outdated Page Age Threshold (Days)',
  sponsor_name: 'Named CTO / Project Sponsor',
  project_manager_name: 'Named Project Manager',
  licence_expiry_date: 'Legacy Platform Licence Expiry Date',
  review_cadence_days: 'Operations Periodic Review Cycle (Days)',
  migration_adapter: 'Configured Migration Adapter',
  new_platform_base_url: 'Target Platform Base URL',
  old_platform_base_url: 'Legacy Platform Base URL',
};

export function ProjectSettingsPage() {
  const [settings, setSettings] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await api.settings();
      setSettings(res.items);
      setDrafts(Object.fromEntries(res.items.map((s) => [s.key, s.value])));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (key) => {
    setError('');
    setMsg('');
    try {
      await api.updateSetting(key, drafts[key]);
      setMsg(`Updated '${FRIENDLY_LABELS[key] || key}' and logged in Audit Logs.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="banner banner-warning">
        <div>
          <strong>Governance Controls:</strong> The outdated-age threshold is configurable here (pending CTO approval), and Charter Sponsor / Project Manager fields allow formal appointment without inventing names.
        </div>
      </div>

      {error && <div className="banner banner-danger">{error}</div>}
      {msg && <div className="banner" style={{ background: '#ECFDF5', borderColor: '#BBF7D0', color: '#166534' }}>{msg}</div>}

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Project &amp; Operations Governance Settings</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Setting</th>
                <th>Purpose</th>
                <th>Value</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {settings.map((s) => (
                <tr key={s.key}>
                  <td className="text-xs font-semibold">{FRIENDLY_LABELS[s.key] || s.key}</td>
                  <td className="text-xs">
                    <div>{s.description}</div>
                    {s.requires_cto_approval ? (
                      <div className="mt-2"><StatusBadge value="WARNING" label="Requires CTO Approval" /></div>
                    ) : null}
                  </td>
                  <td style={{ minWidth: 260 }}>
                    <input
                      className="input"
                      value={drafts[s.key] || ''}
                      onChange={(e) => setDrafts({ ...drafts, [s.key]: e.target.value })}
                    />
                  </td>
                  <td>
                    <button className="btn btn-primary btn-sm" onClick={() => handleSave(s.key)}>
                      Save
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
