const express = require('express');
const { authenticate, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');

function createLinkRouter(linkService) {
  const router = express.Router();
  router.use(authenticate);

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const result = linkService.listLinks(req.query);
      res.json(result);
    })
  );

  router.post(
    '/scan',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER', 'TEAM_REVIEWER'),
    asyncHandler(async (req, res) => {
      const result = linkService.scanAllPages(req.user);
      res.json(result);
    })
  );

  router.post(
    '/:id/repair',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER', 'TEAM_REVIEWER'),
    asyncHandler(async (req, res) => {
      const link = linkService.repairLink(Number(req.params.id), req.body || {}, req.user);
      res.json({ link });
    })
  );

  return router;
}

module.exports = { createLinkRouter };
