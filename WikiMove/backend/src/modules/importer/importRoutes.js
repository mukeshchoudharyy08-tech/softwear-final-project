const express = require('express');
const { authenticate, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');

function createImportRouter(importService) {
  const router = express.Router();
  router.use(authenticate);

  router.get(
    '/batches',
    asyncHandler(async (req, res) => {
      const items = importService.listBatches();
      res.json({ items });
    })
  );

  router.post(
    '/',
    requireRole('ADMIN', 'PROJECT_MANAGER', 'TECHNICAL_WRITER', 'CTO_SPONSOR'),
    asyncHandler(async (req, res) => {
      const { format, filename, payload } = req.body || {};
      const result = importService.importRecords({ format, filename, payload }, req.user);
      res.status(201).json(result);
    })
  );

  return router;
}

module.exports = { createImportRouter };
