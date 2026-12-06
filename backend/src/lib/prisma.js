import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../../generated/prisma/client.js";

function createDatabaseAdapter() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("Falta configurar DATABASE_URL en backend/.env.");
  }

  const url = new URL(connectionString);
  const databaseName = decodeURIComponent(url.pathname.replace(/^\//, ""));

  if (url.protocol !== "mysql:" || !databaseName) {
    throw new Error("DATABASE_URL debe ser una URL MySQL válida con nombre de base.");
  }

  return new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port) || 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: databaseName,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 5,
  });
}

const prismaGlobal = globalThis;

export const prisma =
  prismaGlobal.__desafioMentalPrisma ??
  new PrismaClient({ adapter: createDatabaseAdapter() });

if (process.env.NODE_ENV !== "production") {
  prismaGlobal.__desafioMentalPrisma = prisma;
}
