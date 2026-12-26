import React from 'react';

const STATUS_STYLE = {
  Imported: 'badge-neutral',
  'Pending Review': 'badge-info',
  'Under Review': 'badge-accent',
  'Approved Keep': 'badge-success',
  'Approved Archive': 'badge-warning',
  'Approved Delete': 'badge-danger',
  'Queued for Migration': 'badge-accent',
  Migrating: 'badge-info',
  Migrated: 'badge-success',
  'Migration Failed': 'badge-danger',
  Archived: 'badge-warning',
  Deleted: 'badge-danger',
  'Needs Re-review': 'badge-warning',
  VALID: 'badge-success',
  REDIRECTED: 'badge-info',
  BROKEN: 'badge-danger',
  PENDING: 'badge-warning',
  MISSING: 'badge-warning',
  INVALID: 'badge-danger',
  SUCCEEDED: 'badge-success',
  FAILED: 'badge-danger',
  QUEUED: 'badge-accent',
  RUNNING: 'badge-info',
  SYNTHETIC_DEMO: 'badge-warning',
  IMPORTED_CSV: 'badge-success',
  IMPORTED_JSON: 'badge-success',
  CRITICAL: 'badge-danger',
  HIGH: 'badge-danger',
  MEDIUM: 'badge-warning',
  LOW: 'badge-neutral',
  OPEN: 'badge-danger',
  MITIGATING: 'badge-warning',
  MONITORED: 'badge-info',
  IN_PROGRESS: 'badge-info',
  COMPLETED: 'badge-success',
  RESOLVED: 'badge-success',
  NOT_STARTED: 'badge-neutral',
  WARNING: 'badge-gold',
};

export function StatusBadge({ value, label }) {
  const cls = STATUS_STYLE[value] || 'badge-neutral';
  return <span className={`badge ${cls}`}>{label || value}</span>;
}
