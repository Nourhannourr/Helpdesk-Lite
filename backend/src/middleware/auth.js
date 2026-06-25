import jwt from 'jsonwebtoken';
import db from '../db.js';

export function authenticate(req, res, next) {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function authorize(roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}

export function attachUserDetails(req, res, next) {
  try {
    const user = db.prepare(
      'SELECT id, name, email, role FROM users WHERE id = ?'
    ).get(req.user.id);

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = { ...req.user, ...user };
    next();
  } catch (err) {
    next(err);
  }
}
