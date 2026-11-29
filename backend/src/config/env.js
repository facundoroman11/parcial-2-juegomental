
import 'dotenv/config';

export const PORT = Number(process.env.PORT) || 3000;
export const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

export function isAllowedClientOrigin(origin) {
  if (!origin || origin === CLIENT_URL) {
    return true;
  }

  if (process.env.NODE_ENV !== 'development') {
    return false;
  }

  try {
    const url = new URL(origin);

    const isLocalHost =
      url.hostname === 'localhost' ||
      url.hostname === '127.0.0.1';

    const port = Number(url.port);

    return isLocalHost && port >= 5173 && port <= 5199;
  } catch {
    return false;
  }
}
