import { Router } from 'express';
import db from '../db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/staff', authenticate, authorize(['staff', 'manager']), (_req, res, next) => {
  try {
    const staff = db.prepare(
      `SELECT id, name, email, role FROM users WHERE role = 'staff' ORDER BY name`
    ).all();
    res.json(staff);
  } catch (err) {
    next(err);
  }
});

export default router;
