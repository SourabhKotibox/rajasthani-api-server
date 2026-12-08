import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { publicUser } from '../data/db.js';
import { approvalError, resolveAccountStatus, TALENT_FEATURE_MESSAGE, TALENT_UPLOAD_MESSAGE, TALENT_WRITE_FORBIDDEN_MESSAGE } from '../services/approval.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header) return null;
  const value = Array.isArray(header) ? header[0] : header;
  if (!value.startsWith('Bearer ')) return null;
  return value.slice('Bearer '.length).trim() || null;
}

export function signToken(user) {
  return jwt.sign({ sub: String(user.id || user._id), role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

async function attachActiveUser(user) {
  const accountStatus = await resolveAccountStatus(user);
  if (!user.accountStatus) user.accountStatus = accountStatus;
  if (user.role !== 'admin' && accountStatus !== 'active') return null;
  return publicUser(user);
}

export async function optionalAuth(req, _res, next) {
  const token = extractBearerToken(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const id = payload.sub;
    const user = await User.findById(id);
    // A pending or rejected token must not widen public queries. Treat it as anonymous.
    if (user) {
      const active = await attachActiveUser(user);
      if (active) req.user = active;
    }
  } catch {
    req.user = undefined;
  }
  return next();
}

export async function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const id = payload.sub;
    const user = await User.findById(id);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    const accountStatus = await resolveAccountStatus(user);
    if (!user.accountStatus) user.accountStatus = accountStatus;
    if (user.role !== 'admin' && accountStatus !== 'active') {
      const denied = approvalError(accountStatus);
      return res.status(denied.status).json(denied.body);
    }
    req.user = publicUser(user);
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

/** Talent cannot publish profile or portfolio content directly. Admins still can. */
export function requireAdminContent(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      error: TALENT_WRITE_FORBIDDEN_MESSAGE,
      code: 'talent_write_forbidden',
    });
  }
  return next();
}

export function rejectTalent(req, res, next) {
  if (req.user?.role === 'talent') {
    return res.status(403).json({
      error: TALENT_FEATURE_MESSAGE,
      code: 'talent_feature_unavailable',
    });
  }
  return next();
}

/** Blocks a talent session, including a pending or rejected token that optionalAuth ignores. */
export function blockTalentToken(error = TALENT_FEATURE_MESSAGE, code = 'talent_feature_unavailable') {
  return async (req, res, next) => {
    if (req.user?.role === 'talent') {
      return res.status(403).json({ error, code });
    }
    const token = extractBearerToken(req);
    if (!token) return next();
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      const user = await User.findById(payload.sub).select('role');
      if (user?.role === 'talent') return res.status(403).json({ error, code });
    } catch {
      // A bad token does not grant a guest upload or payment either way.
    }
    return next();
  };
}

export function rejectTalentUpload(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      error: TALENT_UPLOAD_MESSAGE,
      code: 'talent_upload_forbidden',
    });
  }
  return next();
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    return next();
  };
}
