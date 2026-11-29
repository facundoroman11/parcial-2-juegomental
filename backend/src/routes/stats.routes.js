import { Router } from 'express';
import { stats } from '../controllers/stats.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', requireAuth, stats);

export default router;