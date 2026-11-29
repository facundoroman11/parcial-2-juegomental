import { Router } from 'express';
import {
  currentUser,
  login,
  logout,
  register
} from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuth, currentUser);
router.post('/logout', requireAuth, logout);

export default router;