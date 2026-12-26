import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';

const SAMPLE_CSV = `external_page_id,title,old_url,last_updated_at,team_code,owner_email,category,tags,content,is_critical
COMP-1001,Payment Webhook Runbook,https://legacy-wiki.company.local/pages/comp-1001,2026-10-15,TEAM-03,reviewer.team03@wikimove.local,Runbooks,payments;webhooks,Critical webhook retry SOP referencing https://legacy-wiki.company.local/pages/demo-wiki-00001,true
COMP-1002,Legacy Auth v1 Deprecation Notes,https://legacy-wiki.company.local/pages/comp-1002,2019-04-11,TEAM-02,reviewer.team02@wikimove.local,Architecture,auth;legacy,Deprecated v1 auth architecture kept for audit history.,false
COMP-1003,Undated Onboarding Scratchpad,https://legacy-wiki.company.local/pages/comp-1003,,TEAM-12,,Onboarding,draft,Missing timestamp requires manual SME verification.,false`;

const SAMPLE_JSON = JSON.stringify(
  [
    {
      external_page_id: 'COMP-2001',
      title: 'Zero-Downtime Database Failover Guide',
      old_url: 'https://legacy-wiki.company.local/pages/comp-2001',
      last_updated_at: '2026-11-20',
      team_code: 'TEAM-08',
      owner_email: 'reviewer.team08@wikimove.local',
      category: 'Runbooks',
      tags: ['database', 'failover', 'dr'],
      content: 'Primary failover runbook. Related: https://legacy-wiki.company.local/pages/demo-wiki-00002',
      is_critical: true,
    },
  ],
  null,
  2
);

export function ImportCentrePage() {
  const [format, setFormat] = useState('CSV');
  const [filename, setFilename] = useState('company_wiki_export.csv');
  const [payload, setPayload] = useState(SAMPLE_CSV);
  const [batches, setBatches] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadBatches = async () => {
    try {
      const res = await api.importBatches();
      setBatches(res.items);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadBatches();
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFilename(file.name);
    if (file.name.toLowerCase().endsWith('.json')) setFormat('JSON');
    else setFormat('CSV');
    const reader = new FileReader();
    reader.onload = () => setPayload(String(reader.result || ''));
    reader.readAsText(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setSubmitting(true);
    try {
      const res = await api.importPages(format, filename, payload);
      setResult(res);
      await loadBatches();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="banner banner-info">
        <div>
          <strong>FR-01 Bulk Wiki Import Interface:</strong> Imported CSV/JSON records are tagged{' '}
          <span className="mono">IMPORTED_CSV</span> or <span className="mono">IMPORTED_JSON</span>, clearly separated from{' '}
          <span className="mono">SYNTHETIC_DEMO</span> records. Dates are validated via BVA/Equivalence Partitioning on import.
        </div>
      </div>

      {error && <div className="banner banner-danger">{error}</div>}

      {result && (
        <div className="banner" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', color: '#14532d' }}>
          <div>
            <strong>Import Batch #{result.batchId} Completed ({result.dataSource}):</strong>{' '}
            Imported <strong>{result.importedCount}</strong> of {result.totalRecords} records ({result.failedCount} rejected).
            {result.errors?.length > 0 && (
              <ul style={{ margin: '6px 0 0 18px' }}>
                {result.errors.slice(0, 5).map((e, i) => (
                  <li key={i} className="text-xs">Row {e.row}: {e.reason}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-2 mb-4">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Import CSV / JSON Wiki Pages</h3>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setFormat('CSV');
                  setFilename('company_wiki_export.csv');
                  setPayload(SAMPLE_CSV);
                }}
              >
                Load CSV Sample
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setFormat('JSON');
                  setFilename('company_wiki_export.json');
                  setPayload(SAMPLE_JSON);
                }}
              >
                Load JSON Sample
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-3">
            <div className="grid grid-2">
              <div>
                <label className="text-xs font-semibold">Format</label>
                <select className="select mt-2" value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="CSV">CSV</option>
                  <option value="JSON">JSON</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold">Batch Filename</label>
                <input className="input mt-2" value={filename} onChange={(e) => setFilename(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold">Or Choose Local File (.csv / .json)</label>
              <input className="input mt-2" type="file" accept=".csv,.json,text/csv,application/json" onChange={handleFileUpload} />
            </div>

            <div>
              <label className="text-xs font-semibold">Import Payload</label>
              <textarea
                className="textarea mono mt-2"
                rows={10}
                value={payload}
                onChange={(e) => setPayload(e.target.value)}
                required
              />
            </div>

            <div>
              <button className="btn btn-primary" type="submit" disabled={submitting}>
                {submitting ? 'Importing...' : `Run ${format} Import`}
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Import Batch History</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Batch</th>
                  <th>Filename</th>
                  <th>Source</th>
                  <th>Imported / Total</th>
                  <th>Failed</th>
                </tr>
              </thead>
              <tbody>
                {batches.map((b) => (
                  <tr key={b.id}>
                    <td className="mono">#{b.id}</td>
                    <td>
                      <div className="font-semibold text-xs">{b.filename}</div>
                      <div className="text-xs text-muted">{b.created_at}</div>
                    </td>
                    <td><StatusBadge value={b.data_source} /></td>
                    <td className="mono">{b.imported_count} / {b.total_records}</td>
                    <td className="mono">{b.failed_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
