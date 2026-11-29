
import { Router } from 'express';

import {
  active,
  answer,
  finish,
  history,
  start
} from '../controllers/game.controller.js';

import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);

// Consultar el historial
router.get('/', history);

// Recuperar una partida activa
router.get('/active', active);

// Iniciar una partida
router.post('/start', start);

// Registrar una respuesta
router.post('/:id/answer', answer);

// Finalizar o abandonar una partida
router.post('/:id/finish', finish);

export default router;
