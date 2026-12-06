import 'dotenv/config';
import app from './src/app.js';
import { PORT } from './src/config/env.js';
import { prisma } from './src/lib/prisma.js';

async function startServer() {
  await prisma.$connect();
  const server = app.listen(PORT, () => {
    console.log('API lista en http://localhost:' + PORT);
  });

  const shutdown = async () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch(async (error) => {
  console.error('No se pudo iniciar el backend:', error.message);
  await prisma.$disconnect();
  process.exitCode = 1;
});
