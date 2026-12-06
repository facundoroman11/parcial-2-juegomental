import "dotenv/config";
import { createSalt, hashPassword } from "../src/utils/password.js";
import { bancoPreguntasInicial } from "../src/seeders/preguntas.js";
import { prisma } from "../src/lib/prisma.js";

const categoryNames = {
  fútbol_argentino: "Fútbol Argentino",
  fútbol_internacional: "Fútbol Internacional",
  liga_española: "Liga Española",
  premier_league: "Premier League",
};

function validateInitialBank() {
  const categories = new Set(
    bancoPreguntasInicial.map((question) => question.category),
  );
  const seedKeys = new Set();

  if (bancoPreguntasInicial.length < 20 || categories.size < 4) {
    throw new Error(
      "El banco inicial debe contener al menos 20 preguntas en 4 categorías.",
    );
  }

  for (const question of bancoPreguntasInicial) {
    const seedKey = `bank-question:${question.id}`;
    const options = question.options;

    if (seedKeys.has(seedKey)) {
      throw new Error(`El identificador de semilla ${seedKey} está duplicado.`);
    }
    seedKeys.add(seedKey);

    if (
      typeof question.question !== "string" ||
      !question.question.trim() ||
      !Array.isArray(options) ||
      options.length !== 4 ||
      options.some((option) => typeof option !== "string" || !option.trim()) ||
      new Set(options.map((option) => option.trim())).size !== 4 ||
      !Number.isInteger(question.correctIndex) ||
      question.correctIndex < 0 ||
      question.correctIndex > 3 ||
      !Number.isInteger(question.points) ||
      question.points < 1
    ) {
      throw new Error(`La pregunta inicial ${seedKey} no cumple las reglas.`);
    }
  }
}

async function ensureDefaultAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const username = process.env.ADMIN_USERNAME?.trim() || "admin";
  const password = process.env.ADMIN_PASSWORD;

  if (
    !email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    username.length < 4 ||
    username.length > 16 ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    throw new Error(
      "Revisá ADMIN_EMAIL, ADMIN_USERNAME y ADMIN_PASSWORD en backend/.env. El usuario debe tener entre 4 y 16 caracteres y la contraseña al menos 8.",
    );
  }

  const existingAdmin = await prisma.user.findFirst({
    where: { role: "ADMIN" },
    select: { id: true },
  });

  if (existingAdmin) return;

  const existingAccount = await prisma.user.findUnique({ where: { email } });

  if (existingAccount) {
    throw new Error(
      "ADMIN_EMAIL ya pertenece a una cuenta normal. Revisá esa cuenta antes de promoverla.",
    );
  }

  const salt = createSalt();

  await prisma.user.create({
    data: {
      username,
      email,
      passwordSalt: salt,
      passwordHash: hashPassword(password, salt),
      role: "ADMIN",
    },
  });
}

async function seedCategories() {
  const categorySlugs = new Set(
    bancoPreguntasInicial.map((question) => question.category),
  );
  const categoryIds = new Map();

  for (const slug of categorySlugs) {
    const name = categoryNames[slug] || slug;
    const category = await prisma.category.upsert({
      where: { slug },
      update: { name, isActive: true },
      create: { slug, name },
      select: { id: true },
    });

    categoryIds.set(slug, category.id);
  }

  return categoryIds;
}

async function seedQuestions(categoryIds) {
  for (const question of bancoPreguntasInicial) {
    const seedKey = `bank-question:${question.id}`;
    const categoryId = categoryIds.get(question.category);

    await prisma.question.upsert({
      where: { seedKey },
      update: {},
      create: {
        seedKey,
        categoryId,
        prompt: question.question.trim(),
        points: question.points,
        options: {
          create: question.options.map((text, position) => ({
            text: text.trim(),
            position,
            isCorrect: position === question.correctIndex,
          })),
        },
      },
    });
  }
}

async function main() {
  validateInitialBank();
  await ensureDefaultAdmin();
  const categoryIds = await seedCategories();
  await seedQuestions(categoryIds);

  console.log(
    `Seed listo: ${bancoPreguntasInicial.length} preguntas iniciales en ${categoryIds.size} categorías.`,
  );
}

main()
  .catch((error) => {
    console.error("No se pudo completar el seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
