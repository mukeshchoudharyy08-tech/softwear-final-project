import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { api, setStoredToken } from '../api/client';

const DEMO_ACCOUNTS = [
  { label: 'Project Manager (Appointed PM)', email: 'pm@wikimove.local', role: 'PROJECT_MANAGER' },
  { label: 'CTO / Project Sponsor', email: 'cto.sponsor@wikimove.local', role: 'CTO_SPONSOR' },
  { label: 'Technical Writer (3 days/wk)', email: 'writer@wikimove.local', role: 'TECHNICAL_WRITER' },
  { label: 'Team 01 Reviewer (1 day/wk)', email: 'reviewer.team01@wikimove.local', role: 'TEAM_REVIEWER' },
  { label: 'System Administrator', email: 'admin@wikimove.local', role: 'ADMIN' },
];

export function LoginView({ onAuthenticated }) {
  const [email, setEmail] = useState('pm@wikimove.local');
  const [password, setPassword] = useState('WikiMove@2026');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login(email, password);
      setStoredToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: 'linear-gradient(155deg, #1F2A44 0%, #151D31 55%, #243150 100%)',
      }}
    >
      <div className="card stagger-1" style={{ maxWidth: 440, width: '100%', padding: 32, border: '1px solid rgba(198,167,94,0.45)' }}>
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <span className="badge badge-gold">Case Study No. 90</span>
          <h1 className="font-display" style={{ fontSize: 30, margin: '10px 0 4px', color: '#1F2A44' }}>
            WikiMove
          </h1>
          <div className="text-sm text-muted">
            Knowledge Base Migration &amp; Ownership Platform
          </div>
        </div>

        {error && <div className="banner banner-danger">{error}</div>}

        <form onSubmit={handleSubmit} className="grid gap-3">
          <div>
            <label className="text-xs font-semibold">Select Role (Quick Fill)</label>
            <select
              className="select mt-2"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setPassword('WikiMove@2026');
              }}
            >
              {DEMO_ACCOUNTS.map((acc) => (
                <option key={acc.email} value={acc.email}>
                  {acc.label} ({acc.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold">Email</label>
            <input
              className="input mt-2"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold">Password (Demo: <span className="mono">WikiMove@2026</span>)</label>
            <input
              className="input mt-2"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ padding: '11px 16px', marginTop: 6 }}>
            {loading ? 'Signing in...' : 'Sign In'} <ArrowRight size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
