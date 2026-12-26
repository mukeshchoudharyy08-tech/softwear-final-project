import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { StatusBadge } from './StatusBadge';

export function PageDetailModal({ pageId, onClose, onUpdated, onNavigateToTriage }) {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ title: '', category: '', lastUpdatedAt: '', isCritical: false });
  const [commentText, setCommentText] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.pageDetail(pageId);
      setPage(res.page);
      setForm({
        title: res.page.title,
        category: res.page.category,
        lastUpdatedAt: res.page.last_updated_at || '',
        isCritical: Boolean(res.page.is_critical),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pageId) load();
  }, [pageId]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.updatePage(pageId, form);
      setEditing(false);
      await load();
      if (onUpdated) onUpdated();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await api.addComment(pageId, commentText);
      setCommentText('');
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!pageId) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-3">
          <div>
            <span className="mono text-muted">{page?.external_page_id}</span>
            <h3 style={{ margin: '2px 0 0', fontSize: 17 }}>{page ? page.title : 'Loading Page...'}</h3>
          </div>
          <button className="btn btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        {error && <div className="banner banner-danger">{error}</div>}
        {loading && <p className="text-muted">Loading page record...</p>}

        {page && (
          <>
            <div className="flex gap-2 mb-3" style={{ flexWrap: 'wrap' }}>
              <StatusBadge value={page.status} />
              <StatusBadge value={page.data_source} />
              <StatusBadge value={page.date_status} label={`Date: ${page.date_status}`} />
              {page.is_critical ? <StatusBadge value="CRITICAL" label="Critical Page" /> : null}
              {page.legal_retention_required ? <StatusBadge value="WARNING" label="Legal Retention" /> : null}
            </div>

            <div className="grid grid-2 mb-3" style={{ background: '#f8fafc', padding: 12, borderRadius: 6, border: '1px solid #e2e8f0' }}>
              <div>
                <div className="text-xs text-muted">Team &amp; Ownership</div>
                <div className="font-semibold">{page.team_name || 'Unassigned Team'}</div>
                <div className="text-sm">Primary Owner: {page.owner_name || 'Unassigned'}</div>
                <div className="text-sm text-muted">Backup Owner: {page.backup_owner_name || 'None'}</div>
              </div>
              <div>
                <div className="text-xs text-muted">Age &amp; URLs</div>
                <div className="text-sm">
                  Last Updated: <span className="mono">{page.last_updated_at || 'N/A'}</span>{' '}
                  {page.age_days !== null ? `(${page.age_days} days; threshold ${page.thresholdDays}d)` : ''}
                </div>
                <div className="text-xs mono text-muted" style={{ wordBreak: 'break-all' }}>
                  Old: {page.old_url}
                </div>
                {page.new_url && (
                  <div className="text-xs mono" style={{ color: '#15803d', wordBreak: 'break-all' }}>
                    New: {page.new_url}
                  </div>
                )}
              </div>
            </div>

            <div className="mb-3">
              <div className="flex justify-between items-center mb-2">
                <strong className="text-sm">Content Preview</strong>
                <div className="flex gap-2">
                  <button className="btn btn-sm" onClick={() => setEditing(!editing)}>
                    {editing ? 'Cancel Edit' : 'Edit Metadata'}
                  </button>
                  {onNavigateToTriage && (
                    <button className="btn btn-primary btn-sm" onClick={() => onNavigateToTriage(page.id)}>
                      Open in Triage
                    </button>
                  )}
                </div>
              </div>
              {editing ? (
                <form onSubmit={handleSave} className="grid gap-2" style={{ background: '#f8fafc', padding: 12, borderRadius: 6 }}>
                  <label className="text-xs font-semibold">Title</label>
                  <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                  <div className="grid grid-2">
                    <div>
                      <label className="text-xs font-semibold">Category</label>
                      <input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs font-semibold">Last Updated (YYYY-MM-DD)</label>
                      <input className="input" value={form.lastUpdatedAt} onChange={(e) => setForm({ ...form, lastUpdatedAt: e.target.value })} />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.isCritical}
                      onChange={(e) => setForm({ ...form, isCritical: e.target.checked })}
                    />
                    Mark as Critical Page (Wave 1 Priority)
                  </label>
                  <div>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : (
                <div style={{ background: '#f8fafc', padding: 10, borderRadius: 6, border: '1px solid #e2e8f0', fontSize: 13 }}>
                  {page.content || <em className="text-muted">No body content.</em>}
                </div>
              )}
            </div>

            <div className="grid grid-2 mb-3">
              <div>
                <strong className="text-sm">Internal Links ({page.links?.length || 0})</strong>
                <div className="mt-2" style={{ maxHeight: 130, overflowY: 'auto' }}>
                  {(page.links || []).length === 0 ? (
                    <div className="text-xs text-muted">No internal links recorded.</div>
                  ) : (
                    page.links.map((l) => (
                      <div key={l.id} className="text-xs mb-2" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: 4 }}>
                        <StatusBadge value={l.status} /> <span className="mono">{l.raw_href}</span>
                        {l.mapped_new_url && <div className="mono text-muted">→ {l.mapped_new_url}</div>}
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div>
                <strong className="text-sm">Ownership History ({page.ownershipHistory?.length || 0})</strong>
                <div className="mt-2" style={{ maxHeight: 130, overflowY: 'auto' }}>
                  {(page.ownershipHistory || []).map((h) => (
                    <div key={h.id} className="text-xs mb-2" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: 4 }}>
                      <strong>{h.owner_name || 'Unassigned'}</strong> ({h.team_name || 'No team'})
                      <div className="text-muted">
                        {h.reason} · {h.effective_from}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <strong className="text-sm">Review &amp; Triage History ({page.reviews?.length || 0})</strong>
              <form onSubmit={handleAddComment} className="flex gap-2 mt-2 mb-2">
                <input
                  className="input"
                  placeholder="Add review inspection note..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <button className="btn btn-sm" type="submit">
                  Add Note
                </button>
              </form>
              {(page.reviews || []).map((r) => (
                <div key={r.id} className="text-xs mb-2" style={{ background: '#f8fafc', padding: 8, borderRadius: 6 }}>
                  <div className="flex justify-between">
                    <strong>{r.reviewer_name || 'System'}</strong>
                    <span className="text-muted">{r.created_at}</span>
                  </div>
                  <div>
                    Outcome: <strong>{r.outcome}</strong> {r.recommended_decision ? `(${r.recommended_decision})` : ''} — {r.comments}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
