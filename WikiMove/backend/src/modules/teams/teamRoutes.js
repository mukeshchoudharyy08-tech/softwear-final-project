const express = require('express');
const { authenticate, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');

function createTeamRouter(teamService) {
  const router = express.Router();
  router.use(authenticate);

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const teams = teamService.listTeamsWithWorkload();
      res.json({ items: teams });
    })
  );

  router.post(
    '/assign/:pageId',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER', 'TEAM_REVIEWER', 'CTO_SPONSOR'),
    asyncHandler(async (req, res) => {
      const page = teamService.assignPageOwnership(Number(req.params.pageId), req.body || {}, req.user);
      res.json({ page });
    })
  );

  router.post(
    '/bulk-assign',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER', 'CTO_SPONSOR'),
    asyncHandler(async (req, res) => {
      const { pageIds, teamId, ownerId, backupOwnerId, reason } = req.body || {};
      const result = teamService.bulkAssignTeam(pageIds, { teamId, ownerId, backupOwnerId, reason }, req.user);
      res.json(result);
    })
  );

  router.get(
    '/ownership-history/:pageId',
    asyncHandler(async (req, res) => {
      const history = teamService.getOwnershipHistory(Number(req.params.pageId));
      res.json({ items: history });
    })
  );

  return router;
}

module.exports = { createTeamRouter };
