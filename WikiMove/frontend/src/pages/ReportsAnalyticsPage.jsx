import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { CapacityComparisonChart, CategoryBarChart } from '../components/ProjectCharts';

export function ReportsAnalyticsPage() {
  const [data, setData] = useState(null);
  const [exportMsg, setExportMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.dashboard().then(setData).catch((e) => setError(e.message));
  }, []);

  const handleDownloadSnapshot = async () => {
    try {
      const snapshot = await api.exportSnapshot();
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wikimove-verified-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setExportMsg(`Verified fallback snapshot exported (${snapshot.counts.totalPages} pages, ${snapshot.counts.totalLinks} links).`);
    } catch (err) {
      setError(err.message);
    }
  };

  if (error) return <div className="banner banner-danger">{error}</div>;
  if (!data) return <div className="text-muted">Loading estimation &amp; reports...</div>;

  const b = data.caseStudyBaseline;
  const live = data.liveWorkspaceMetrics;

  const steps = [
    ['Existing Wiki Pages', 'Given in Problem Statement (11 years history)', '14,000 pages'],
    ['Pages to Keep (50%)', '14,000 × 50%', '7,000 pages'],
    ['Triage Effort', '14,000 / 40 pages/person-day', '350 person-days'],
    ['Migration Effort', '7,000 / 25 pages/person-day', '280 person-days'],
    ['Total Required Effort', '350 + 280', '630 person-days'],
    ['Weekly Available Capacity', '3 (Technical Writer) + (12 × 1) (Teams)', '15 person-days/week'],
    ['Estimated Duration', '630 / 15', '42 weeks (workload-based estimate)'],
    ['Licence Expiry Deadline', '6 months (approx.)', '26 weeks'],
    ['Projected Schedule Delay', '42 − 26', '16 weeks beyond licence expiry'],
    ['Available Effort in 26 Weeks', '26 × 15', '390 person-days'],
    ['Effort Shortfall', '630 − 390', '240 person-days'],
  ];

  return (
    <div>
      {exportMsg && <div className="banner" style={{ background: '#ECFDF5', borderColor: '#BBF7D0', color: '#166534' }}>{exportMsg}</div>}

      <div className="grid grid-2 mb-4">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Effort &amp; Deadline Graph</h3>
            <span className="badge badge-danger">42 vs 26 Weeks</span>
          </div>
          <CapacityComparisonChart baseline={b} />
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Where Data Comes From &amp; Where It Is Stored</h3>
          </div>
          <div className="text-sm" style={{ lineHeight: 1.65 }}>
            <p style={{ margin: '0 0 8px' }}>
              <strong>1. Project Math:</strong> Fixed constants from <strong>Case Study No. 90</strong> (<span className="mono">backend/src/config/env.js</span>).
            </p>
            <p style={{ margin: '0 0 8px' }}>
              <strong>2. Demo &amp; Imported Pages:</strong> Stored persistently in local <strong>SQLite</strong> (<span className="mono">WikiMove/database/wikimove.db</span>) across 15 tables. Demo rows are tagged <span className="mono">SYNTHETIC_DEMO</span>; real uploads are tagged <span className="mono">IMPORTED_CSV</span> / <span className="mono">IMPORTED_JSON</span>.
            </p>
            <p style={{ margin: 0 }}>
              <strong>3. Migrated Pages:</strong> Saved via <span className="mono">LocalDemoPlatformAdapter</span> into table <span className="mono">migrated_platform_store</span>.
            </p>
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-header">
          <div>
            <h3 className="card-title">Case Study No. 90 — Step-by-Step Estimation Sheet</h3>
            <div className="text-xs text-muted">{b.disclaimer}</div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={handleDownloadSnapshot}>
            Download Verified Backup Export (JSON)
          </button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Metric</th>
                <th>Formula / Source</th>
                <th>Exact Value</th>
              </tr>
            </thead>
            <tbody>
              {steps.map(([metric, formula, val]) => (
                <tr key={metric}>
                  <td className="font-semibold">{metric}</td>
                  <td className="mono text-xs">{formula}</td>
                  <td className="mono font-semibold">{val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Live Database Breakdown by Status</h3>
          </div>
          <table>
            <thead>
              <tr>
                <th>Lifecycle Status</th>
                <th>Count</th>
                <th>Share</th>
              </tr>
            </thead>
            <tbody>
              {data.statusBreakdown.map((s) => (
                <tr key={s.status}>
                  <td className="font-semibold text-xs">{s.status}</td>
                  <td className="mono">{s.count}</td>
                  <td className="mono text-xs">
                    {live.totalPages > 0 ? ((s.count / live.totalPages) * 100).toFixed(1) : 0}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Live Database Breakdown by Category</h3>
          </div>
          <CategoryBarChart categories={data.categoryBreakdown} total={live.totalPages} />
        </div>
      </div>
    </div>
  );
}
