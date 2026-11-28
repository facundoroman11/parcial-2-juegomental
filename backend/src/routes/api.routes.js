import { Router } from 'express';
import authRoutes from './auth.routes.js';
import questionRoutes from './question.routes.js';
import gameRoutes from './game.routes.js';
import statsRoutes from './stats.routes.js';
import rankingRoutes from './ranking.routes.js';
import adminRoutes from './admin.routes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ message: 'Servidor de Desafío Mental funcionando.' });
});

router.use('/auth', authRoutes);
router.use('/questions', questionRoutes);
router.use('/games', gameRoutes);
router.use('/stats', statsRoutes);
router.use('/ranking', rankingRoutes);
router.use('/admin/questions', adminRoutes);

export default router;