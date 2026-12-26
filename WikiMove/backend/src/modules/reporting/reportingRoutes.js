const express = require('express');
const { authenticate, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');

function createReportingRouter(reportingService) {
  const router = express.Router();
  router.use(authenticate);

  router.get(
    '/dashboard',
    asyncHandler(async (req, res) => {
      const dataSourceFilter = req.query.dataSource || '';
      const summary = reportingService.getDashboardSummary({ dataSourceFilter });
      res.json(summary);
    })
  );

  router.get(
    '/settings',
    asyncHandler(async (req, res) => {
      const items = reportingService.getSettings();
      res.json({ items });
    })
  );

  router.patch(
    '/settings/:key',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'CTO_SPONSOR', 'TECHNICAL_WRITER'),
    asyncHandler(async (req, res) => {
      const { value } = req.body || {};
      const updated = reportingService.updateSetting(req.params.key, value, req.user);
      res.json({ setting: updated });
    })
  );

  router.get(
    '/export',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'CTO_SPONSOR', 'TECHNICAL_WRITER'),
    asyncHandler(async (req, res) => {
      const snapshot = reportingService.exportVerifiedSnapshot(req.user);
      res.json(snapshot);
    })
  );

  return router;
}

module.exports = { createReportingRouter };
