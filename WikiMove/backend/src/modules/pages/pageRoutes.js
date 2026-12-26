const express = require('express');
const { authenticate, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');

function createPageRouter(pageService) {
  const router = express.Router();
  router.use(authenticate);

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const result = pageService.searchPages(req.query);
      res.json(result);
    })
  );

  router.get(
    '/categories',
    asyncHandler(async (req, res) => {
      const categories = pageService.getCategories();
      res.json({ items: categories });
    })
  );

  router.get(
    '/:id',
    asyncHandler(async (req, res) => {
      const page = pageService.getPageById(Number(req.params.id));
      res.json({ page });
    })
  );

  router.patch(
    '/:id',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER', 'TEAM_REVIEWER'),
    asyncHandler(async (req, res) => {
      const page = pageService.updatePageMetadata(Number(req.params.id), req.body || {}, req.user);
      res.json({ page });
    })
  );

  router.post(
    '/:id/transition',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER', 'TEAM_REVIEWER'),
    asyncHandler(async (req, res) => {
      const { targetStatus, reason } = req.body || {};
      const page = pageService.transitionStatus(Number(req.params.id), targetStatus, req.user, reason);
      res.json({ page });
    })
  );

  return router;
}

module.exports = { createPageRouter };
