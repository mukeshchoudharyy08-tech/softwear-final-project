const express = require('express');
const { authenticate } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');

function createAuditRouter(auditService) {
  const router = express.Router();
  router.use(authenticate);

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const { module, action, entityType, search, limit = 100, offset = 0 } = req.query;
      const result = auditService.list({ module, action, entityType, search, limit, offset });
      res.json(result);
    })
  );

  return router;
}

module.exports = { createAuditRouter };
