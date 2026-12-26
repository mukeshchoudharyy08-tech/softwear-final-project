const path = require('path');

/**
 * Fixed Case Study No. 90 Baseline Constants.
 * STRICT RULE: Never alter these source figures.
 */
const CASE_STUDY_BASELINE = Object.freeze({
  projectName: 'WikiMove',
  existingPages: 14000,
  historicalYears: 11,
  keepPercentage: 0.5,
  pagesToKeep: 7000,
  triageRatePerDay: 40,
  migrationRatePerDay: 25,
  triageEffortDays: 350,
  migrationEffortDays: 280,
  totalEffortDays: 630,
  techWriterDaysPerWeek: 3,
  engineeringTeamCount: 12,
  teamDaysPerWeekEach: 1,
  weeklyAvailableEffortDays: 15,
  estimatedDurationWeeks: 42,
  licenceDeadlineWeeks: 26,
  scheduleDelayWeeks: 16,
  availableEffortIn26Weeks: 390,
  effortShortfallDays: 240,
});

const VALID_PAGE_STATUSES = Object.freeze([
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
  'Needs Re-review',
]);

const VALID_TRANSITIONS = Object.freeze({
  'Imported': ['Pending Review', 'Under Review'],
  'Pending Review': ['Under Review', 'Needs Re-review'],
  'Under Review': ['Approved Keep', 'Approved Archive', 'Approved Delete', 'Needs Re-review'],
  'Needs Re-review': ['Pending Review', 'Under Review'],
  'Approved Keep': ['Queued for Migration', 'Needs Re-review'],
  'Approved Archive': ['Archived', 'Needs Re-review'],
  'Approved Delete': ['Deleted', 'Needs Re-review'],
  'Queued for Migration': ['Migrating', 'Migration Failed'],
  'Migrating': ['Migrated', 'Migration Failed'],
  'Migration Failed': ['Queued for Migration', 'Needs Re-review'],
  'Migrated': ['Needs Re-review'],
  'Archived': ['Needs Re-review'],
  'Deleted': [],
});

const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  dbPath: process.env.DB_PATH
    ? path.resolve(process.env.DB_PATH)
    : path.resolve(__dirname, '../../../database/wikimove.db'),
  schemaPath: path.resolve(__dirname, '../../../database/schema.sql'),
  jwtSecret: process.env.JWT_SECRET || 'wikimove-dev-secret-change-in-production',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  defaultOutdatedAgeDays: Number(process.env.OUTDATED_AGE_THRESHOLD_DAYS || 365),
  licenceExpiryDate: process.env.LICENCE_EXPIRY_DATE || '2027-06-16',
  migrationAdapter: process.env.MIGRATION_ADAPTER || 'local-demo',
  newPlatformBaseUrl: process.env.NEW_PLATFORM_BASE_URL || 'https://knowledge.company.local/wiki',
  oldPlatformBaseUrl: process.env.OLD_PLATFORM_BASE_URL || 'https://legacy-wiki.company.local',
};

module.exports = {
  config,
  CASE_STUDY_BASELINE,
  VALID_PAGE_STATUSES,
  VALID_TRANSITIONS,
};
