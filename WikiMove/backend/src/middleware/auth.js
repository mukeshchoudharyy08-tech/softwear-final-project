const { verifyToken } = require('../modules/auth/cryptoUtil');
const { AppError } = require('./errorHandler');

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next(new AppError(401, 'Authentication required: missing Bearer token.'));
  }
  const token = authHeader.slice(7).trim();
  const decoded = verifyToken(token);
  if (!decoded) {
    return next(new AppError(401, 'Invalid or expired authentication token.'));
  }
  req.user = decoded;
  next();
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(403, `Forbidden: role '${req.user.role}' is not authorized for this action.`)
      );
    }
    next();
  };
}

module.exports = {
  authenticate,
  requireRole,
};
