import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowUpRight, Database } from 'lucide-react';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { AnimatedNumber } from '../components/AnimatedNumber';
import {
  TeamWorkloadBarChart,
  CapacityComparisonChart,
  RiskExposureBarChart,
  CategoryBarChart,
} from '../components/ProjectCharts';

function TriageDonutChart({ segments, total }) {
  const [hovered, setHovered] = useState(null);
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className="flex items-center gap-3" style={{ flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', width: 156, height: 156, flexShrink: 0 }}>
        <svg viewBox="0 0 156 156" width="156" height="156" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="78" cy="78" r={radius} fill="none" stroke="#E8DCC8" strokeWidth="18" />
          {segments.map((seg) => {
            const pct = total > 0 ? seg.val / total : 0;
            const dash = pct * circumference;
            const offset = -cumulative * circumference;
            cumulative += pct;
            const isActive = hovered === seg.label;
            return (
              <circle
                key={seg.label}
                cx="78"
                cy="78"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isActive ? 22 : 18}
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
                style={{ transition: 'stroke-width 0.2s ease, opacity 0.2s ease', cursor: 'pointer', opacity: hovered && !isActive ? 0.55 : 1 }}
                onMouseEnter={() => setHovered(seg.label)}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <div className="font-display" style={{ fontSize: 22, fontWeight: 700, color: '#1F2A44' }}>
            {hovered ? segments.find((s) => s.label === hovered)?.val ?? total : total}
          </div>
          <div className="text-xs text-muted" style={{ maxWidth: 86, lineHeight: 1.2 }}>
            {hovered ? hovered : 'Total Pages'}
          </div>
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 200 }} className="grid gap-2">
        {segments.map((row) => {
          const pct = total > 0 ? Math.round((row.val / total) * 100) : 0;
          return (
            <div
              key={row.label}
              onMouseEnter={() => setHovered(row.label)}
              onMouseLeave={() => setHovered(null)}
              style={{
                padding: '4px 8px',
                borderRadius: 6,
                background: hovered === row.label ? '#EFE6D5' : 'transparent',
                transition: 'background 0.15s ease',
                cursor: 'pointer',
              }}
            >
              <div className="flex justify-between text-xs">
                <span className="flex items-center gap-2">
                  <span style={{ width: 9, height: 9, borderRadius: '50%', background: row.color, display: 'inline-block' }} />
                  <strong>{row.label}</strong>
                </span>
                <span className="mono">{row.val} ({pct}%)</span>
              </div>
              <div className="progress-track" style={{ marginTop: 4, height: 6 }}>
                <div className="progress-fill" style={{ width: `${pct}%`, background: row.color }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DashboardPage({ onNavigate }) {
  const [data, setData] = useState(null);
  const [dataSourceFilter, setDataSourceFilter] = useState('');
  const [error, setError] = useState('');

  const load = async (ds = dataSourceFilter) => {
    try {
      const res = await api.dashboard(ds);
      setData(res);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load(dataSourceFilter);
  }, [dataSourceFilter]);

  if (error) return <div className="banner banner-danger">{error}</div>;
  if (!data) return <div className="text-muted">Loading live dashboard metrics...</div>;

  const { caseStudyBaseline: base, liveWorkspaceMetrics: live, licenceCountdown: lic, teamProgress, topRisks, categoryBreakdown } = data;

  const triageSegments = [
    { label: 'Pending / Under Review', val: live.pendingPages, color: '#6C778E' },
    { label: 'Approved Keep / Queued', val: Math.max(0, live.pagesKept - live.pagesMigrated - live.failedMigrations), color: '#1F2A44' },
    { label: 'Migrated Successfully', val: live.pagesMigrated, color: '#166534' },
    { label: 'Migration Failed', val: live.failedMigrations, color: '#991B1B' },
    { label: 'Archived', val: live.pagesArchived, color: '#C6A75E' },
    { label: 'Deleted', val: live.pagesDeleted, color: '#B45309' },
  ];

  return (
    <div>
      {/* Navy & Soft Gold Licence-Expiry Alert */}
      <div className="banner banner-danger stagger-1">
        <AlertTriangle size={22} color="#C6A75E" style={{ flexShrink: 0, marginTop: 2 }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 14.5, color: '#D6BA73' }}>
            Licence Deadline Conflict: 42-Week Workload Estimate vs. 26-Week Deadline (16 Weeks Delay · 240 Person-Days Shortfall)
          </div>
          <div className="text-sm mt-2" style={{ color: 'rgba(246, 241, 231, 0.9)' }}>
            At <strong>{base.weeklyAvailableEffortDays} person-days/week</strong> (Writer 3 + 12 Teams × 1), <strong>{base.totalEffortDays} person-days</strong> take <strong>{base.estimatedDurationWeeks} weeks</strong>.
            Only <strong>{base.availableEffortIn26Weeks} person-days</strong> fit inside {base.licenceDeadlineWeeks} weeks.
          </div>
        </div>
        <button className="btn btn-gold btn-sm" onClick={() => onNavigate('risks')}>
          Fallback Plan <ArrowUpRight size={14} />
        </button>
      </div>

      {/* Data Origin & Storage Bar */}
      <div className="card mb-4 stagger-1" style={{ background: '#F6F1E7', padding: '12px 16px' }}>
        <div className="flex justify-between items-center" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div className="flex items-center gap-2" style={{ flexWrap: 'wrap' }}>
            <Database size={16} color="#1F2A44" />
            <span className="text-xs font-semibold">Data Source &amp; Storage:</span>
            <span className="text-xs text-muted">
              Stored locally in SQLite (<span className="mono">database/wikimove.db</span>) · Baseline figures from Case Study No. 90 ·
            </span>
            <StatusBadge value="SYNTHETIC_DEMO" label={`Synthetic Demo: ${live.syntheticDemoPages}`} />
            <StatusBadge value="IMPORTED_JSON" label={`Imported CSV/JSON: ${live.importedPages}`} />
          </div>
          <div className="flex items-center gap-2">
            <select
              className="select"
              style={{ width: 210, padding: '5px 8px', fontSize: 12 }}
              value={dataSourceFilter}
              onChange={(e) => setDataSourceFilter(e.target.value)}
            >
              <option value="">All Pages ({live.totalPages})</option>
              <option value="SYNTHETIC_DEMO">Synthetic Demo ({live.syntheticDemoPages})</option>
              <option value="IMPORTED_CSV">Imported CSV</option>
              <option value="IMPORTED_JSON">Imported JSON</option>
            </select>
            <span className="text-xs text-muted mono">Expiry: {lic.licenceExpiryDate}</span>
          </div>
        </div>
      </div>

      {/* Animated KPI Cards */}
      <div className="grid grid-4 mb-4">
        <div className="card kpi-card stagger-1">
          <div className="kpi-label">Pages in Workspace</div>
          <div className="kpi-value"><AnimatedNumber value={live.totalPages} /></div>
          <div className="kpi-meta">Case Study Scope: {base.existingPages.toLocaleString()} pages</div>
        </div>
        <div className="card kpi-card stagger-2">
          <div className="kpi-label">Reviewed / Pending</div>
          <div className="kpi-value">
            <AnimatedNumber value={live.reviewedPages} />{' '}
            <span className="text-muted" style={{ fontSize: 15, fontFamily: 'var(--font-sans)' }}>/ {live.pendingPages}</span>
          </div>
          <div className="kpi-meta">Completion: <strong>{live.completionPercentage}%</strong></div>
        </div>
        <div className="card kpi-card stagger-3">
          <div className="kpi-label">Keep / Archive / Delete</div>
          <div className="kpi-value">
            <AnimatedNumber value={live.pagesKept} /> / <AnimatedNumber value={live.pagesArchived} /> / <AnimatedNumber value={live.pagesDeleted} />
          </div>
          <div className="kpi-meta">Baseline Keep Target: {base.pagesToKeep.toLocaleString()} (50%)</div>
        </div>
        <div className="card kpi-card stagger-4">
          <div className="kpi-label">Migrated / Failed / Links</div>
          <div className="kpi-value">
            <span style={{ color: '#166534' }}><AnimatedNumber value={live.pagesMigrated} /></span> /{' '}
            <span style={{ color: '#991B1B' }}><AnimatedNumber value={live.failedMigrations} /></span> /{' '}
            <span style={{ color: '#9A6B16' }}><AnimatedNumber value={live.brokenLinks} /></span>
          </div>
          <div className="kpi-meta">Remaining Effort (DB): <strong>{live.estimatedRemainingEffortDays} pd</strong></div>
        </div>
      </div>

      {/* Graphs Row 1: Effort Comparison Column Chart + Triage Donut Chart */}
      <div className="grid grid-2 mb-4">
        <div className="card stagger-2">
          <div className="card-header">
            <h3 className="card-title">Graph 1: Workload vs. 26-Week Licence Deadline</h3>
            <span className="badge badge-danger">240 pd Shortfall</span>
          </div>
          <CapacityComparisonChart baseline={base} />
        </div>

        <div className="card stagger-3">
          <div className="card-header">
            <h3 className="card-title">Graph 2: Live Triage &amp; Migration Breakdown</h3>
            <button className="btn btn-primary btn-sm" onClick={() => onNavigate('triage')}>
              Open Triage
            </button>
          </div>
          <TriageDonutChart segments={triageSegments} total={live.totalPages} />
        </div>
      </div>

      {/* Graphs Row 2: 12-Team Workload Bar Chart + Risk Exposure Bar Chart */}
      <div className="grid grid-2 mb-4">
        <div className="card stagger-3">
          <div className="card-header">
            <h3 className="card-title">Graph 3: 12 Engineering Teams Progress Chart</h3>
            <button className="btn btn-sm" onClick={() => onNavigate('teams')}>
              Assign Owners
            </button>
          </div>
          <TeamWorkloadBarChart teams={teamProgress} />
        </div>

        <div className="card stagger-4">
          <div className="card-header">
            <h3 className="card-title">Graph 4: Risk Exposure Ranking (P × I)</h3>
            <button className="btn btn-sm" onClick={() => onNavigate('risks')}>
              Risks &amp; Issues
            </button>
          </div>
          <RiskExposureBarChart risks={topRisks} />
        </div>
      </div>

      {/* Graph Row 3: Category Distribution */}
      <div className="card stagger-4">
        <div className="card-header">
          <h3 className="card-title">Graph 5: Wiki Pages by Category</h3>
          <button className="btn btn-sm" onClick={() => onNavigate('pages')}>
            Browse All Pages
          </button>
        </div>
        <CategoryBarChart categories={categoryBreakdown} total={live.totalPages} />
      </div>
    </div>
  );
}
