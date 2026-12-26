const express = require('express');
const { authenticate, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');

function createMigrationRouter(migrationService) {
  const router = express.Router();
  router.use(authenticate);

  router.get(
    '/jobs',
    asyncHandler(async (req, res) => {
      const items = migrationService.listJobs(req.query);
      res.json({ items });
    })
  );

  router.get(
    '/adapter-health',
    asyncHandler(async (req, res) => {
      const health = await migrationService.getAdapterHealth();
      res.json(health);
    })
  );

  router.get(
    '/target-store',
    asyncHandler(async (req, res) => {
      const items = migrationService.listTargetStore();
      res.json({ items });
    })
  );

  router.post(
    '/queue/:pageId',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER'),
    asyncHandler(async (req, res) => {
      const job = migrationService.enqueuePage(Number(req.params.pageId), req.user);
      res.status(201).json({ job });
    })
  );

  router.post(
    '/queue-approved',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER'),
    asyncHandler(async (req, res) => {
      const result = migrationService.enqueueAllApprovedKeep(req.user);
      res.status(201).json(result);
    })
  );

  router.post(
    '/run/:jobId',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER'),
    asyncHandler(async (req, res) => {
      const { simulateFailure } = req.body || {};
      const result = await migrationService.runMigrationJob(Number(req.params.jobId), req.user, {
        simulateFailure: Boolean(simulateFailure),
      });
      res.json(result);
    })
  );

  router.post(
    '/run-queued',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER'),
    asyncHandler(async (req, res) => {
      const result = await migrationService.runAllQueued(req.user);
      res.json(result);
    })
  );

  return router;
}

module.exports = { createMigrationRouter };
