import React, { useState } from 'react';

/**
 * Interactive 12-Team Workload Grouped Bar Chart (Assigned vs Reviewed vs Migrated)
 */
export function TeamWorkloadBarChart({ teams = [] }) {
  const [hoveredId, setHoveredId] = useState(null);
  const maxVal = Math.max(1, ...teams.map((t) => t.total_pages || 0));
  const chartHeight = 170;

  return (
    <div>
      <div className="flex justify-between items-center mb-2" style={{ flexWrap: 'wrap', gap: 8 }}>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-2">
            <span style={{ width: 10, height: 10, borderRadius: 2, background: '#E8DCC8', border: '1px solid #9F813C', display: 'inline-block' }} />
            Assigned
          </span>
          <span className="flex items-center gap-2">
            <span style={{ width: 10, height: 10, borderRadius: 2, background: '#1F2A44', display: 'inline-block' }} />
            Reviewed
          </span>
          <span className="flex items-center gap-2">
            <span style={{ width: 10, height: 10, borderRadius: 2, background: '#C6A75E', display: 'inline-block' }} />
            Migrated
          </span>
        </div>
        {hoveredId && (
          <div className="text-xs mono" style={{ color: '#1F2A44', fontWeight: 600 }}>
            {(() => {
              const t = teams.find((x) => x.id === hoveredId);
              return t ? `${t.code}: ${t.total_pages} assigned · ${t.reviewed_pages} reviewed · ${t.migrated_pages} migrated` : '';
            })()}
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, teams.length)}, 1fr)`, gap: 6, alignItems: 'end', height: chartHeight + 36, paddingTop: 10 }}>
        {teams.map((t) => {
          const hAssigned = Math.round(((t.total_pages || 0) / maxVal) * chartHeight);
          const hReviewed = Math.round(((t.reviewed_pages || 0) / maxVal) * chartHeight);
          const hMigrated = Math.round(((t.migrated_pages || 0) / maxVal) * chartHeight);
          const isHover = hoveredId === t.id;
          return (
            <div
              key={t.id}
              onMouseEnter={() => setHoveredId(t.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'pointer',
                padding: '4px 2px',
                borderRadius: 6,
                background: isHover ? '#EFE6D5' : 'transparent',
                transition: 'background 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: chartHeight }}>
                <div
                  title={`${t.code} Assigned: ${t.total_pages}`}
                  style={{ width: 9, height: Math.max(4, hAssigned), background: '#E8DCC8', border: '1px solid #9F813C', borderRadius: '3px 3px 0 0', transition: 'height 0.5s ease' }}
                />
                <div
                  title={`${t.code} Reviewed: ${t.reviewed_pages}`}
                  style={{ width: 9, height: Math.max(2, hReviewed), background: '#1F2A44', borderRadius: '3px 3px 0 0', transition: 'height 0.5s ease' }}
                />
                <div
                  title={`${t.code} Migrated: ${t.migrated_pages}`}
                  style={{ width: 9, height: Math.max(2, hMigrated), background: '#C6A75E', borderRadius: '3px 3px 0 0', transition: 'height 0.5s ease' }}
                />
              </div>
              <div className="mono" style={{ fontSize: 10, marginTop: 6, color: '#1F2A44', fontWeight: isHover ? 700 : 500 }}>
                T{t.code.replace('TEAM-', '')}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Visual Effort & Timeline Comparison Column Graph (26 Weeks vs 42 Weeks)
 */
export function CapacityComparisonChart({ baseline }) {
  const cols = [
    {
      label: 'Available in 26 Weeks',
      value: baseline.availableEffortIn26Weeks,
      weeks: `${baseline.licenceDeadlineWeeks} wks`,
      color: '#C6A75E',
      textColor: '#1F2A44',
    },
    {
      label: 'Triage Effort (14k / 40)',
      value: baseline.triageEffortDays,
      weeks: '23.3 wks',
      color: '#2A3859',
      textColor: '#F6F1E7',
    },
    {
      label: 'Migration Effort (7k / 25)',
      value: baseline.migrationEffortDays,
      weeks: '18.7 wks',
      color: '#1F2A44',
      textColor: '#F6F1E7',
    },
    {
      label: 'Total Required (42 Wks)',
      value: baseline.totalEffortDays,
      weeks: `${baseline.estimatedDurationWeeks} wks`,
      color: '#991B1B',
      textColor: '#FFFFFF',
    },
    {
      label: 'Shortfall Gap',
      value: baseline.effortShortfallDays,
      weeks: `+${baseline.scheduleDelayWeeks} wks delay`,
      color: '#B45309',
      textColor: '#FFFFFF',
    },
  ];
  const maxPd = 660;
  const maxHeight = 148;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, alignItems: 'end', paddingTop: 14 }}>
      {cols.map((c) => {
        const h = Math.round((c.value / maxPd) * maxHeight);
        return (
          <div key={c.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div className="mono" style={{ fontSize: 11.5, fontWeight: 700, color: '#1F2A44', marginBottom: 4 }}>
              {c.value} pd
            </div>
            <div
              style={{
                width: '100%',
                maxWidth: 64,
                height: h,
                background: c.color,
                borderRadius: '6px 6px 2px 2px',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                paddingBottom: 6,
                color: c.textColor,
                fontSize: 10,
                fontWeight: 600,
                transition: 'height 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {c.weeks}
            </div>
            <div className="text-xs text-muted" style={{ marginTop: 6, lineHeight: 1.25 }}>
              {c.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Horizontal Exposure Bar Graph for Case Study Risks
 */
export function RiskExposureBarChart({ risks = [] }) {
  const maxExp = 5;
  return (
    <div className="grid gap-3">
      {risks.map((r) => {
        const pct = Math.min(100, Math.round((r.exposure / maxExp) * 100));
        const barColor = r.exposure >= 3.5 ? '#991B1B' : r.exposure >= 3.0 ? '#B45309' : '#1F2A44';
        return (
          <div key={r.id}>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold">
                #{r.priority_rank} {r.title} <span className="text-muted">(P={r.probability} × I={r.impact})</span>
              </span>
              <span className="mono font-semibold" style={{ color: barColor }}>
                {r.exposure}
              </span>
            </div>
            <div className="progress-track" style={{ height: 10 }}>
              <div className="progress-fill" style={{ width: `${pct}%`, background: barColor }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Horizontal Bar Graph for Categories
 */
export function CategoryBarChart({ categories = [], total = 1 }) {
  return (
    <div className="grid gap-2">
      {categories.map((c) => {
        const pct = total > 0 ? Math.round((c.count / total) * 100) : 0;
        return (
          <div key={c.category}>
            <div className="flex justify-between text-xs">
              <span className="font-semibold">{c.category}</span>
              <span className="mono text-muted">{c.count} pages ({pct}%)</span>
            </div>
            <div className="progress-track" style={{ marginTop: 3, height: 7 }}>
              <div className="progress-fill" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #1F2A44, #C6A75E)' }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
