import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { publicUser } from '../data/db.js';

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

export async function optionalAuth(req, _res, next) {
  const token = extractBearerToken(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const id = payload.sub;
    const user = await User.findById(id);
    if (user) req.user = publicUser(user);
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
    req.user = publicUser(user);
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    return next();
  };
}
