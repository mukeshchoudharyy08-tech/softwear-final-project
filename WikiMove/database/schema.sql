-- WikiMove (Case Study No. 90) - Relational Database Schema (SQLite)
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS engineering_teams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL UNIQUE,
    lead_user_id INTEGER NULL,
    weekly_capacity_days REAL NOT NULL DEFAULT 1.0 CHECK (weekly_capacity_days >= 0),
    slack_channel TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('CTO_SPONSOR', 'PROJECT_MANAGER', 'TECHNICAL_WRITER', 'TEAM_REVIEWER', 'ADMIN')),
    team_id INTEGER NULL REFERENCES engineering_teams(id) ON DELETE SET NULL,
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS import_batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_format TEXT NOT NULL CHECK (source_format IN ('CSV', 'JSON', 'SEED')),
    data_source TEXT NOT NULL CHECK (data_source IN ('IMPORTED_CSV', 'IMPORTED_JSON', 'SYNTHETIC_DEMO')),
    filename TEXT NOT NULL,
    total_records INTEGER NOT NULL DEFAULT 0,
    imported_count INTEGER NOT NULL DEFAULT 0,
    failed_count INTEGER NOT NULL DEFAULT 0,
    error_summary_json TEXT DEFAULT '[]',
    imported_by INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS wiki_pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    external_page_id TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '',
    old_url TEXT NOT NULL UNIQUE,
    new_url TEXT NULL,
    last_updated_at TEXT NULL,
    date_status TEXT NOT NULL DEFAULT 'VALID' CHECK (date_status IN ('VALID', 'MISSING', 'INVALID')),
    team_id INTEGER NULL REFERENCES engineering_teams(id) ON DELETE SET NULL,
    owner_id INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    backup_owner_id INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    category TEXT NOT NULL DEFAULT 'General',
    tags_json TEXT NOT NULL DEFAULT '[]',
    attachments_json TEXT NOT NULL DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'Imported' CHECK (
        status IN (
            'Imported',
            'Pending Review',
            'Under Review',
            'Approved Keep',
            'Approved Archive',
            'Approved Delete',
            'Queued for Migration',
            'Migrating',
            'Migrated',
            'Migration Failed',
            'Archived',
            'Deleted',
            'Needs Re-review'
        )
    ),
    data_source TEXT NOT NULL DEFAULT 'IMPORTED_JSON' CHECK (data_source IN ('IMPORTED_CSV', 'IMPORTED_JSON', 'SYNTHETIC_DEMO')),
    import_batch_id INTEGER NULL REFERENCES import_batches(id) ON DELETE SET NULL,
    is_useful INTEGER NULL CHECK (is_useful IN (0, 1)),
    has_historical_value INTEGER NOT NULL DEFAULT 0 CHECK (has_historical_value IN (0, 1)),
    is_duplicate_or_obsolete INTEGER NOT NULL DEFAULT 0 CHECK (is_duplicate_or_obsolete IN (0, 1)),
    legal_retention_required INTEGER NOT NULL DEFAULT 0 CHECK (legal_retention_required IN (0, 1)),
    is_critical INTEGER NOT NULL DEFAULT 0 CHECK (is_critical IN (0, 1)),
    monthly_views INTEGER NOT NULL DEFAULT 0,
    next_review_due_at TEXT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_wiki_pages_status ON wiki_pages(status);
CREATE INDEX IF NOT EXISTS idx_wiki_pages_team ON wiki_pages(team_id);
CREATE INDEX IF NOT EXISTS idx_wiki_pages_owner ON wiki_pages(owner_id);
CREATE INDEX IF NOT EXISTS idx_wiki_pages_category ON wiki_pages(category);
CREATE INDEX IF NOT EXISTS idx_wiki_pages_last_updated ON wiki_pages(last_updated_at);
CREATE INDEX IF NOT EXISTS idx_wiki_pages_data_source ON wiki_pages(data_source);
CREATE INDEX IF NOT EXISTS idx_wiki_pages_title ON wiki_pages(title);

CREATE TABLE IF NOT EXISTS page_ownership_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    page_id INTEGER NOT NULL REFERENCES wiki_pages(id) ON DELETE CASCADE,
    owner_id INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    backup_owner_id INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    team_id INTEGER NULL REFERENCES engineering_teams(id) ON DELETE SET NULL,
    assigned_by INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    reason TEXT NOT NULL DEFAULT 'Ownership update',
    effective_from TEXT NOT NULL DEFAULT (datetime('now')),
    effective_to TEXT NULL
);

CREATE INDEX IF NOT EXISTS idx_ownership_page ON page_ownership_history(page_id);

CREATE TABLE IF NOT EXISTS triage_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    rule_code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    priority INTEGER NOT NULL DEFAULT 10,
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    conditions_json TEXT NOT NULL,
    recommended_decision TEXT NOT NULL CHECK (recommended_decision IN ('KEEP', 'ARCHIVE', 'DELETE', 'MANUAL_REVIEW')),
    requires_approval INTEGER NOT NULL DEFAULT 1 CHECK (requires_approval IN (0, 1)),
    updated_by INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS triage_decisions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    page_id INTEGER NOT NULL REFERENCES wiki_pages(id) ON DELETE CASCADE,
    decision TEXT NOT NULL CHECK (decision IN ('KEEP', 'ARCHIVE', 'DELETE')),
    rule_id INTEGER NULL REFERENCES triage_rules(id) ON DELETE SET NULL,
    rationale TEXT NOT NULL,
    decided_by INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    approval_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (approval_status IN ('PENDING', 'APPROVED', 'REJECTED')),
    approved_by INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    approved_at TEXT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_triage_page ON triage_decisions(page_id);
CREATE INDEX IF NOT EXISTS idx_triage_approval ON triage_decisions(approval_status);

CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    page_id INTEGER NOT NULL REFERENCES wiki_pages(id) ON DELETE CASCADE,
    reviewer_id INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    outcome TEXT NOT NULL CHECK (outcome IN ('APPROVED', 'REJECTED', 'NEEDS_REREVIEW', 'COMMENT')),
    recommended_decision TEXT NULL CHECK (recommended_decision IN ('KEEP', 'ARCHIVE', 'DELETE')),
    comments TEXT NOT NULL,
    checklist_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_reviews_page ON reviews(page_id);

CREATE TABLE IF NOT EXISTS migration_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    page_id INTEGER NOT NULL REFERENCES wiki_pages(id) ON DELETE CASCADE,
    adapter_name TEXT NOT NULL DEFAULT 'local-demo',
    status TEXT NOT NULL DEFAULT 'QUEUED' CHECK (status IN ('QUEUED', 'RUNNING', 'SUCCEEDED', 'FAILED')),
    attempt_count INTEGER NOT NULL DEFAULT 0,
    target_url TEXT NULL,
    target_external_id TEXT NULL,
    payload_checksum TEXT NULL,
    error_message TEXT NULL,
    queued_by INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    started_at TEXT NULL,
    completed_at TEXT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_migration_page ON migration_jobs(page_id);
CREATE INDEX IF NOT EXISTS idx_migration_status ON migration_jobs(status);

CREATE TABLE IF NOT EXISTS migrated_platform_store (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_page_id INTEGER NOT NULL UNIQUE REFERENCES wiki_pages(id) ON DELETE CASCADE,
    target_external_id TEXT NOT NULL UNIQUE,
    target_url TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    metadata_json TEXT NOT NULL,
    attachments_json TEXT NOT NULL DEFAULT '[]',
    migrated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS link_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_page_id INTEGER NOT NULL REFERENCES wiki_pages(id) ON DELETE CASCADE,
    raw_href TEXT NOT NULL,
    target_page_id INTEGER NULL REFERENCES wiki_pages(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('VALID', 'BROKEN', 'REDIRECTED', 'PENDING')),
    mapped_new_url TEXT NULL,
    repaired_by INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    repaired_at TEXT NULL,
    last_checked_at TEXT NOT NULL DEFAULT (datetime('now')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_links_source ON link_records(source_page_id);
CREATE INDEX IF NOT EXISTS idx_links_status ON link_records(status);

CREATE TABLE IF NOT EXISTS risks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    risk_code TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    probability REAL NOT NULL CHECK (probability >= 0 AND probability <= 1),
    impact INTEGER NOT NULL CHECK (impact >= 1 AND impact <= 10),
    exposure REAL NOT NULL,
    priority_rank INTEGER NOT NULL,
    owner_role TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'MITIGATING', 'MONITORED', 'CLOSED')),
    mitigation_plan TEXT NOT NULL,
    monitoring_plan TEXT NOT NULL,
    management_contingency TEXT NOT NULL,
    is_baseline_risk INTEGER NOT NULL DEFAULT 0 CHECK (is_baseline_risk IN (0, 1)),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS issues (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    issue_code TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
    status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED')),
    owner_role TEXT NOT NULL,
    resolution_notes TEXT DEFAULT '',
    reported_at TEXT NOT NULL DEFAULT (datetime('now')),
    resolved_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_id INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    actor_email TEXT NOT NULL DEFAULT 'system',
    actor_role TEXT NOT NULL DEFAULT 'SYSTEM',
    module TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NULL,
    details_json TEXT NOT NULL DEFAULT '{}',
    ip_address TEXT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_module ON audit_logs(module);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);

CREATE TABLE IF NOT EXISTS project_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    description TEXT NOT NULL,
    requires_cto_approval INTEGER NOT NULL DEFAULT 0 CHECK (requires_cto_approval IN (0, 1)),
    updated_by INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS fallback_milestones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'NOT_STARTED' CHECK (status IN ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED')),
    owner_role TEXT NOT NULL,
    due_week INTEGER NOT NULL,
    notes TEXT DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
