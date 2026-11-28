import { Router } from 'express';
import {
  finish,
  history,
  start
} from '../controllers/game.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);
router.get('/', history);
router.post('/start', start);
router.post('/:id/finish', finish);

export default router;