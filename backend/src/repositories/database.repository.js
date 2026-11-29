
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bancoPreguntasInicial } from '../seeders/preguntas.js';
import { createEmptyDatabase } from '../models/database.model.js';

const repositoryFolder = dirname(fileURLToPath(import.meta.url));
const databasePath = resolve(repositoryFolder, '../../data/db.json');
const temporaryPath = databasePath + '.tmp';

let writeQueue = Promise.resolve();

async function writeDatabaseFile(database) {
  const contents = JSON.stringify(database, null, 2);

  await writeFile(temporaryPath, contents, 'utf8');
  await rename(temporaryPath, databasePath);
}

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
  await writeQueue.catch(() => {});

  const fileContents = await readFile(databasePath, 'utf8');
  return JSON.parse(fileContents);
}

export function saveDatabase(database) {
  const currentWrite = writeQueue
    .catch(() => {})
    .then(() => writeDatabaseFile(database));

  writeQueue = currentWrite;

  return currentWrite;
}

export function updateDatabase(updater) {
  const currentUpdate = writeQueue
    .catch(() => {})
    .then(async () => {
      const fileContents = await readFile(databasePath, 'utf8');
      const database = JSON.parse(fileContents);

      const result = await updater(database);

      await writeDatabaseFile(database);

      return result;
    });

  writeQueue = currentUpdate;

  return currentUpdate;
}
