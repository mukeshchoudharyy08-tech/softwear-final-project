const express = require('express');
const { authenticate, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');

function createAuthRouter(authService) {
  const router = express.Router();

  router.post(
    '/login',
    asyncHandler(async (req, res) => {
      const { email, password } = req.body || {};
      const result = authService.login(email, password, req.ip);
      res.json(result);
    })
  );

  router.get(
    '/me',
    authenticate,
    asyncHandler(async (req, res) => {
      const profile = authService.getProfile(req.user.id);
      res.json({ user: profile });
    })
  );

  router.get(
    '/users',
    authenticate,
    asyncHandler(async (req, res) => {
      const users = authService.listUsers();
      res.json({ items: users });
    })
  );

  router.post(
    '/users',
    authenticate,
    requireRole('ADMIN', 'PROJECT_MANAGER', 'CTO_SPONSOR'),
    asyncHandler(async (req, res) => {
      const created = authService.createUser(req.body || {}, req.user);
      res.status(201).json({ user: created });
    })
  );

  return router;
}

module.exports = { createAuthRouter };
