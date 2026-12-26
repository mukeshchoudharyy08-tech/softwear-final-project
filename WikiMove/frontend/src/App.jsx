import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  Upload,
  Filter,
  Users,
  CheckSquare,
  ArrowRightLeft,
  Link2,
  ShieldAlert,
  BarChart3,
  History,
  Settings,
  LogOut,
} from 'lucide-react';
import { api, getStoredToken, setStoredToken } from './api/client';
import { LoginView } from './components/LoginView';
import { DashboardPage } from './pages/DashboardPage';
import { WikiPagesPage } from './pages/WikiPagesPage';
import { ImportCentrePage } from './pages/ImportCentrePage';
import { TriageWorkspacePage } from './pages/TriageWorkspacePage';
import { TeamManagementPage } from './pages/TeamManagementPage';
import { ReviewQueuePage } from './pages/ReviewQueuePage';
import { MigrationCentrePage } from './pages/MigrationCentrePage';
import { LinkValidationPage } from './pages/LinkValidationPage';
import { RiskRegisterPage } from './pages/RiskRegisterPage';
import { ReportsAnalyticsPage } from './pages/ReportsAnalyticsPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { ProjectSettingsPage } from './pages/ProjectSettingsPage';

const NAV_GROUPS = [
  {
    label: '1. Overview & Inventory',
    items: [
      { id: 'dashboard', label: 'Dashboard & Graphs', subtitle: 'Visual charts, live KPIs & 42-wk vs 26-wk licence alert', icon: LayoutDashboard },
      { id: 'pages', label: 'Wiki Pages', subtitle: 'Search, filter & inspect pages', icon: FileText },
      { id: 'import', label: 'Import CSV / JSON', subtitle: 'Bulk import existing wiki pages (FR-01)', icon: Upload },
    ],
  },
  {
    label: '2. Clean & Assign Owners',
    items: [
      { id: 'triage', label: 'Content Triage', subtitle: 'KEEP / ARCHIVE / DELETE decisions & rules (FR-05)', icon: Filter },
      { id: 'teams', label: '12 Teams & Owners', subtitle: 'Assign teams, primary & backup owners (FR-04)', icon: Users },
      { id: 'review', label: 'Review Approvals', subtitle: 'Approve or reject triage decisions (FR-06)', icon: CheckSquare },
    ],
  },
  {
    label: '3. Migrate & Fix Links',
    items: [
      { id: 'migration', label: 'Migration Queue', subtitle: 'Migrate Approved KEEP pages only (FR-07/08)', icon: ArrowRightLeft },
      { id: 'links', label: 'Link Validation', subtitle: 'Find broken links & map old → new URLs (FR-09)', icon: Link2 },
    ],
  },
  {
    label: '4. PM, Risks & Governance',
    items: [
      { id: 'risks', label: 'Risks & Issue Log', subtitle: 'Exposure ranking (4.2–2.0), fallback & Issue Log', icon: ShieldAlert },
      { id: 'reports', label: 'Estimation & Reports', subtitle: '630 pd math, data storage & backup export', icon: BarChart3 },
      { id: 'audit', label: 'Audit Trail', subtitle: 'Permanent ownership & action history (FR-11)', icon: History },
      { id: 'settings', label: 'Governance Settings', subtitle: 'Age threshold, Sponsor/PM names & licence date', icon: Settings },
    ],
  },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activePage, setActivePage] = useState('dashboard');
  const [triageTargetId, setTriageTargetId] = useState(null);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    api
      .me()
      .then((res) => setUser(res.user))
      .catch(() => setStoredToken(''))
      .finally(() => setCheckingAuth(false));
  }, []);

  if (checkingAuth) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1F2A44', color: '#E8DCC8' }}>
        <div className="font-display" style={{ fontSize: 22 }}>Loading WikiMove...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginView onAuthenticated={(u) => setUser(u)} />;
  }

  const allItems = NAV_GROUPS.flatMap((g) => g.items);
  const currentNav = allItems.find((i) => i.id === activePage) || allItems[0];

  const handleOpenTriage = (pageId) => {
    setTriageTargetId(pageId);
    setActivePage('triage');
  };

  const handleLogout = () => {
    setStoredToken('');
    setUser(null);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-title">
            <span className="brand-dot" />
            WikiMove
          </div>
          <div className="brand-sub">Case Study No. 90</div>
        </div>

        <nav className="sidebar-nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="nav-section-label">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                    onClick={() => setActivePage(item.id)}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="text-xs font-semibold" style={{ color: '#F6F1E7' }}>{user.fullName || user.full_name}</div>
          <div className="mono text-xs" style={{ color: '#C6A75E', marginTop: 2 }}>{user.role}</div>
          <button
            className="btn btn-sm mt-2"
            style={{ width: '100%', background: 'rgba(232,220,200,0.12)', color: '#E8DCC8', borderColor: 'rgba(198,167,94,0.35)' }}
            onClick={handleLogout}
          >
            <LogOut size={13} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div>
            <h1 className="page-title">{currentNav.label}</h1>
            <div className="page-subtitle">{currentNav.subtitle}</div>
          </div>
          <div className="flex items-center gap-2">
            <span className="badge badge-accent">Deadline: 26 wks vs Est: 42 wks</span>
          </div>
        </header>

        <main className="content-wrap">
          <div key={activePage} className="page-enter">
            {activePage === 'dashboard' && <DashboardPage onNavigate={setActivePage} />}
            {activePage === 'pages' && <WikiPagesPage onNavigateToTriage={handleOpenTriage} />}
            {activePage === 'import' && <ImportCentrePage />}
            {activePage === 'triage' && <TriageWorkspacePage initialPageId={triageTargetId} />}
            {activePage === 'teams' && <TeamManagementPage />}
            {activePage === 'review' && <ReviewQueuePage />}
            {activePage === 'migration' && <MigrationCentrePage />}
            {activePage === 'links' && <LinkValidationPage />}
            {activePage === 'risks' && <RiskRegisterPage />}
            {activePage === 'reports' && <ReportsAnalyticsPage />}
            {activePage === 'audit' && <AuditLogsPage />}
            {activePage === 'settings' && <ProjectSettingsPage />}
          </div>
        </main>
      </div>
    </div>
  );
}
