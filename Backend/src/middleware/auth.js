import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { mapUser } from '../utils/mappers.js';

export function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    env.jwtSecret,
    { expiresIn: '7d' }
  );
}

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

export function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const db = req.app.locals.db;
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
    if (!row) {
      return res.status(401).json({ message: 'User account not found.' });
    }
    req.user = mapUser(row);
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }
    if (req.user.role !== role) {
      return res.status(403).json({ message: `Only ${role} accounts can perform this action.` });
    }
    next();
  };
}
