import 'dotenv/config';
import app from './src/app.js';
import { PORT } from './src/config/env.js';
import { initializeDatabase } from './src/repositories/database.repository.js';
import { createAdminFromEnvironment } from './src/services/auth.service.js';

async function startServer() {
  await initializeDatabase();
  await createAdminFromEnvironment();

  app.listen(PORT, () => {
    console.log('API lista en http://localhost:' + PORT);
  });
}

startServer().catch((error) => {
  console.error('No se pudo iniciar el backend:', error);
  process.exitCode = 1;
});