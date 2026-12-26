const express = require('express');
const { authenticate, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');

function createRiskRouter(riskService) {
  const router = express.Router();
  router.use(authenticate);

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      res.json({
        risks: riskService.listRisks(),
        issues: riskService.listIssues(),
        fallbackMilestones: riskService.listFallbackMilestones(),
      });
    })
  );

  router.post(
    '/',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'CTO_SPONSOR'),
    asyncHandler(async (req, res) => {
      const risk = riskService.createRisk(req.body || {}, req.user);
      res.status(201).json({ risk });
    })
  );

  router.patch(
    '/:id',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'CTO_SPONSOR', 'TECHNICAL_WRITER'),
    asyncHandler(async (req, res) => {
      const risk = riskService.updateRisk(Number(req.params.id), req.body || {}, req.user);
      res.json({ risk });
    })
  );

  router.post(
    '/issues',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'CTO_SPONSOR', 'TECHNICAL_WRITER', 'TEAM_REVIEWER'),
    asyncHandler(async (req, res) => {
      const issue = riskService.createIssue(req.body || {}, req.user);
      res.status(201).json({ issue });
    })
  );

  router.patch(
    '/issues/:id',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'CTO_SPONSOR', 'TECHNICAL_WRITER'),
    asyncHandler(async (req, res) => {
      const issue = riskService.updateIssue(Number(req.params.id), req.body || {}, req.user);
      res.json({ issue });
    })
  );

  router.patch(
    '/fallback-milestones/:id',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'CTO_SPONSOR', 'TECHNICAL_WRITER'),
    asyncHandler(async (req, res) => {
      const milestone = riskService.updateFallbackMilestone(Number(req.params.id), req.body || {}, req.user);
      res.json({ milestone });
    })
  );

  return router;
}

module.exports = { createRiskRouter };
