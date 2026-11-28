import { Router } from 'express';
import { listQuestions } from '../controllers/question.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', requireAuth, listQuestions);

export default router;