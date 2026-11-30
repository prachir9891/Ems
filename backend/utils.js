'use strict';

/** Tiny helpers shared by the route modules. */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const isValidEmail = (v) => typeof v === 'string' && EMAIL_RE.test(v.trim());

/**
 * Responds 405 with an `Allow` header listing the supported verbs.
 * Used as the fallback handler for a route path.
 */
function methodNotAllowed(allowed) {
  return (req, res) => {
    res.set('Allow', allowed.join(', '));
    res.status(405).json({
      error: 'Method Not Allowed',
      message: `${req.method} is not supported on ${req.originalUrl}`,
      allow: allowed,
    });
  };
}

module.exports = { isNonEmptyString, isValidEmail, methodNotAllowed };
