const express = require('express');
const cors = require('cors');
const { config } = require('./config/env');
const { getDb, initializeSchema } = require('./db/database');
const { errorHandler, AppError } = require('./middleware/errorHandler');
const openapiSpec = require('./docs/openapi.json');

const { AuditService } = require('./modules/audit/auditService');
const { createAuditRouter } = require('./modules/audit/auditRoutes');
const { AuthService } = require('./modules/auth/authService');
const { createAuthRouter } = require('./modules/auth/authRoutes');
const { TeamService } = require('./modules/teams/teamService');
const { createTeamRouter } = require('./modules/teams/teamRoutes');
const { PageService } = require('./modules/pages/pageService');
const { createPageRouter } = require('./modules/pages/pageRoutes');
const { ImportService } = require('./modules/importer/importService');
const { createImportRouter } = require('./modules/importer/importRoutes');
const { TriageService } = require('./modules/triage/triageService');
const { createTriageRouter } = require('./modules/triage/triageRoutes');
const { LocalDemoPlatformAdapter } = require('./modules/migration/adapters/LocalDemoPlatformAdapter');
const { MigrationService } = require('./modules/migration/migrationService');
const { createMigrationRouter } = require('./modules/migration/migrationRoutes');
const { LinkService } = require('./modules/links/linkService');
const { createLinkRouter } = require('./modules/links/linkRoutes');
const { RiskService } = require('./modules/risks/riskService');
const { createRiskRouter } = require('./modules/risks/riskRoutes');
const { ReportingService } = require('./modules/reporting/reportingService');
const { createReportingRouter } = require('./modules/reporting/reportingRoutes');

function createApp(customDb = null) {
  const db = customDb || getDb();
  initializeSchema(db);

  const app = express();
  app.use(cors({ origin: config.corsOrigin === '*' ? true : [config.corsOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'] }));
  app.use(express.json({ limit: '15mb' }));

  // Structured request logging (suppressed during unit tests if NODE_ENV=test)
  if (process.env.NODE_ENV !== 'test') {
    app.use((req, res, next) => {
      const start = Date.now();
      res.on('finish', () => {
        console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`);
      });
      next();
    });
  }

  // Instantiate loosely coupled modular services
  const auditService = new AuditService(db);
  const authService = new AuthService(db, auditService);
  const teamService = new TeamService(db, auditService);
  const pageService = new PageService(db, auditService);
  const importService = new ImportService(db, auditService);
  const triageService = new TriageService(db, auditService);
  const platformAdapter = new LocalDemoPlatformAdapter(db, config.newPlatformBaseUrl);
  const migrationService = new MigrationService(db, platformAdapter, auditService);
  const linkService = new LinkService(db, auditService);
  const riskService = new RiskService(db, auditService);
  const reportingService = new ReportingService(db, auditService);

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'WikiMove API',
      adapter: config.migrationAdapter,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/docs', (req, res) => {
    res.json(openapiSpec);
  });

  app.use('/api/auth', createAuthRouter(authService));
  app.use('/api/import', createImportRouter(importService));
  app.use('/api/pages', createPageRouter(pageService));
  app.use('/api/teams', createTeamRouter(teamService));
  app.use('/api/triage', createTriageRouter(triageService));
  app.use('/api/migration', createMigrationRouter(migrationService));
  app.use('/api/links', createLinkRouter(linkService));
  app.use('/api/risks', createRiskRouter(riskService));
  app.use('/api/reporting', createReportingRouter(reportingService));
  app.use('/api/audit', createAuditRouter(auditService));

  app.use((req, res, next) => {
    next(new AppError(404, `Endpoint not found: ${req.method} ${req.originalUrl}`));
  });

  app.use(errorHandler);

  return {
    app,
    db,
    services: {
      auditService,
      authService,
      teamService,
      pageService,
      importService,
      triageService,
      migrationService,
      linkService,
      riskService,
      reportingService,
    },
  };
}

module.exports = { createApp };
