import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bancoPreguntasInicial } from '../seeders/preguntas.js';
import { createEmptyDatabase } from '../models/database.model.js';

const repositoryFolder = dirname(fileURLToPath(import.meta.url));
const databasePath = resolve(repositoryFolder, '../../data/db.json');
let writeQueue = Promise.resolve();

export async function initializeDatabase() {
  await mkdir(dirname(databasePath), { recursive: true });

  try {
    await readFile(databasePath, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;

    await saveDatabase(createEmptyDatabase(bancoPreguntasInicial));
  }
}

export async function readDatabase() {
  const fileContents = await readFile(databasePath, 'utf8');
  return JSON.parse(fileContents);
}

export function saveDatabase(database) {
  const contents = JSON.stringify(database, null, 2);
  const temporaryPath = databasePath + '.tmp';

  const currentWrite = writeQueue
    .catch(() => {})
    .then(async () => {
      await writeFile(temporaryPath, contents, 'utf8');
      await rename(temporaryPath, databasePath);
    });

  writeQueue = currentWrite;
  return currentWrite;
}
