import { Router } from 'express';
import {
  create,
  listQuestions,
  remove,
  update
} from '../controllers/adminQuestion.controller.js';
import {
  requireAdmin,
  requireAuth
} from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth, requireAdmin);
router.get('/', listQuestions);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

export default router;