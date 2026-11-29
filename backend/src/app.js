import express from 'express';
import cors from 'cors';
import apiRoutes from './routes/api.routes.js';
import { isAllowedClientOrigin } from './config/env.js';
import {
  errorHandler,
  notFoundHandler
} from './middleware/error.middleware.js';

const app = express();

app.use(cors({
  origin(origin, callback) {
    if (isAllowedClientOrigin(origin)) {
      return callback(null, true);
    }

    callback(new Error('Origen no permitido por CORS.'));
  }
}));

app.use(express.json({ limit: '100kb' }));
app.use('/api', apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;