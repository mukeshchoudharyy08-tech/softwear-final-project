const express = require('express');
const { authenticate, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');

function createTriageRouter(triageService) {
  const router = express.Router();
  router.use(authenticate);

  router.get(
    '/rules',
    asyncHandler(async (req, res) => {
      const rules = triageService.listRules();
      res.json({ items: rules });
    })
  );

  router.patch(
    '/rules/:id',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER', 'CTO_SPONSOR'),
    asyncHandler(async (req, res) => {
      const rule = triageService.updateRule(Number(req.params.id), req.body || {}, req.user);
      res.json({ rule });
    })
  );

  router.get(
    '/queue',
    asyncHandler(async (req, res) => {
      const items = triageService.listReviewQueue(req.query);
      res.json({ items });
    })
  );

  router.get(
    '/recommend/:pageId',
    asyncHandler(async (req, res) => {
      const rec = triageService.evaluatePageRecommendation(Number(req.params.pageId));
      res.json(rec);
    })
  );

  router.post(
    '/start-review/:pageId',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER', 'TEAM_REVIEWER'),
    asyncHandler(async (req, res) => {
      const page = triageService.startReview(Number(req.params.pageId), req.user);
      res.json({ page });
    })
  );

  router.post(
    '/decide/:pageId',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER', 'TEAM_REVIEWER'),
    asyncHandler(async (req, res) => {
      const result = triageService.submitTriageDecision(Number(req.params.pageId), req.body || {}, req.user);
      res.status(201).json(result);
    })
  );

  router.post(
    '/decisions/:decisionId/review',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER', 'TEAM_REVIEWER'),
    asyncHandler(async (req, res) => {
      const result = triageService.approveOrRejectDecision(Number(req.params.decisionId), req.body || {}, req.user);
      res.json(result);
    })
  );

  router.post(
    '/execute-disposition/:pageId',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER'),
    asyncHandler(async (req, res) => {
      const page = triageService.executeArchiveOrDelete(Number(req.params.pageId), req.user);
      res.json({ page });
    })
  );

  router.post(
    '/comments/:pageId',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER', 'TEAM_REVIEWER', 'CTO_SPONSOR'),
    asyncHandler(async (req, res) => {
      const review = triageService.addReviewComment(Number(req.params.pageId), req.body || {}, req.user);
      res.status(201).json({ review });
    })
  );

  return router;
}

module.exports = { createTriageRouter };
