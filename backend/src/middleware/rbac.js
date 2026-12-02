export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ ok: false, message: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.admin.role)) {
      return res.status(403).json({
        ok: false,
        message: 'You do not have permission to perform this action.',
      });
    }
    return next();
  };
}
