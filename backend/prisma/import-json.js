import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { bancoPreguntasInicial } from "../src/seeders/preguntas.js";

const scriptFolder = dirname(fileURLToPath(import.meta.url));
const legacyFile = resolve(scriptFolder, "../data/db.json");
const seedQuestionIds = new Set(
  bancoPreguntasInicial.map((question) => String(question.id)),
);
const categoryNames = {
  fútbol_argentino: "Fútbol Argentino",
  fútbol_internacional: "Fútbol Internacional",
  liga_española: "Liga Española",
  premier_league: "Premier League",
};

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function requireArray(database, key) {
  assert(Array.isArray(database[key]), `db.json debe contener un arreglo "${key}".`);
  return database[key];
}

function toDate(milliseconds, label) {
  const value = Number(milliseconds);
  const date = new Date(value);

  assert(Number.isFinite(value) && !Number.isNaN(date.getTime()), `${label} no tiene una fecha válida.`);
  return date;
}

function validateLegacyDatabase(database) {
  assert(database && typeof database === "object", "db.json no tiene un objeto válido.");

  const users = requireArray(database, "users");
  const questions = requireArray(database, "questions");
  const activeGames = requireArray(database, "games");
  const results = requireArray(database, "results");
  const questionById = new Map();
  const userById = new Map();
  const categorySlugs = new Set();
  const gameIds = new Set();
  let answerCount = 0;

  for (const user of users) {
    const id = String(user.id ?? "");
    const email = String(user.email ?? "").trim().toLowerCase();

    assert(id && id.length <= 36, "Hay un usuario sin ID válido.");
    assert(email && user.username && user.password && user.sal, `El usuario ${id} tiene campos requeridos incompletos.`);
    assert(!userById.has(id), `El ID de usuario ${id} está duplicado.`);
    userById.set(id, { ...user, id, email });
  }

  for (const question of questions) {
    const id = String(question.id ?? "");
    const options = question.options;

    assert(id && id.length <= 36, "Hay una pregunta sin ID válido.");
    assert(!questionById.has(id), `El ID de pregunta ${id} está duplicado.`);
    assert(typeof question.question === "string" && question.question.trim(), `La pregunta ${id} no tiene enunciado.`);
    assert(typeof question.category === "string" && question.category.trim(), `La pregunta ${id} no tiene categoría.`);
    assert(Array.isArray(options) && options.length === 4, `La pregunta ${id} no tiene exactamente cuatro opciones.`);
    assert(options.every((option) => typeof option === "string" && option.trim()), `La pregunta ${id} tiene opciones vacías.`);
    assert(Number.isInteger(question.correctIndex) && question.correctIndex >= 0 && question.correctIndex < 4, `La respuesta correcta de la pregunta ${id} no es válida.`);
    assert(Number.isInteger(Number(question.points || 10)) && Number(question.points || 10) > 0, `El puntaje de la pregunta ${id} no es válido.`);

    questionById.set(id, question);
    categorySlugs.add(question.category);
  }

  function validateQuestionReference(questionId, location) {
    const question = questionById.get(String(questionId));
    assert(question, `${location} apunta a una pregunta inexistente (${questionId}).`);
    return question;
  }

  for (const game of activeGames) {
    const id = String(game.id ?? "");
    const userId = String(game.userId ?? "");
    const ids = game.questionIds;
    const answers = Array.isArray(game.answers) ? game.answers : [];

    assert(id && id.length <= 36, "Hay una partida activa sin ID válido.");
    assert(!gameIds.has(id), `El ID de partida ${id} está duplicado.`);
    assert(userById.has(userId), `La partida ${id} apunta a un usuario inexistente.`);
    assert(Array.isArray(ids) && ids.length > 0, `La partida ${id} no tiene preguntas.`);
    assert(typeof game.category === "string" && game.category.trim(), `La partida ${id} no tiene categoría.`);
    for (const questionId of ids) validateQuestionReference(questionId, `La partida ${id}`);
    assert(answers.length <= ids.length, `La partida ${id} tiene más respuestas que preguntas.`);

    gameIds.add(id);
    categorySlugs.add(game.category);
    answerCount += answers.length;
  }

  for (const result of results) {
    const id = String(result.id ?? "");
    const userId = String(result.userId ?? "");
    const answers = result.answers;

    assert(id && id.length <= 36, "Hay un resultado sin ID válido.");
    assert(!gameIds.has(id), `El ID de partida ${id} aparece más de una vez.`);
    assert(userById.has(userId), `El resultado ${id} apunta a un usuario inexistente.`);
    assert(Array.isArray(answers), `El resultado ${id} no tiene respuestas guardadas.`);
    assert(typeof result.category === "string" && result.category.trim(), `El resultado ${id} no tiene categoría.`);

    for (const answer of answers) {
      validateQuestionReference(answer.questionId, `El resultado ${id}`);
      assert(Number.isInteger(answer.selectedIndex), `El resultado ${id} tiene una respuesta inválida.`);
    }

    const total = Number(result.total);
    assert(Number.isInteger(total) && total >= answers.length, `El total de preguntas del resultado ${id} no es válido.`);
    if (result.status === "completed") {
      assert(answers.length === total, `El resultado completado ${id} no tiene todas sus respuestas.`);
    }

    gameIds.add(id);
    categorySlugs.add(result.category);
    answerCount += answers.length;
  }

  return {
    users,
    questions,
    activeGames,
    results,
    questionById,
    userById,
    categorySlugs,
    gameCount: gameIds.size,
    answerCount,
    sessionCount: Array.isArray(database.sessions) ? database.sessions.length : 0,
  };
}

function makeGameQuestion(question, answer, position, categorySlug) {
  const selectedIndex = Number.isInteger(answer?.selectedIndex)
    ? answer.selectedIndex
    : null;
  const isCorrect = answer
    ? typeof answer.correct === "boolean"
      ? answer.correct
      : selectedIndex === question.correctIndex
    : null;

  return {
    questionId: String(question.id),
    position,
    promptSnapshot: question.question,
    categorySnapshot: categorySlug,
    correctIndexSnapshot: question.correctIndex,
    pointsSnapshot: Number(question.points) || 10,
    selectedOptionPosition: selectedIndex,
    isCorrect,
    pointsEarned: Number(answer?.points) || 0,
    options: {
      create: question.options.map((text, optionPosition) => ({
        textSnapshot: text,
        position: optionPosition,
        wasCorrect: optionPosition === question.correctIndex,
      })),
    },
  };
}

function categoryName(slug) {
  return categoryNames[slug] || slug;
}

function buildActiveGame(game, database, categoryIds) {
  const user = database.userById.get(String(game.userId));
  const questionIds = game.questionIds.map(String);
  const answers = Array.isArray(game.answers) ? game.answers : [];
  const startedAt = toDate(game.started, `La partida ${game.id}`);
  const currentIndex = Math.min(
    Math.max(Number(game.currentIndex) || 0, 0),
    questionIds.length,
  );
  const expiry = game.questionExpiresAt
    ? toDate(game.questionExpiresAt, `El vencimiento de la partida ${game.id}`)
    : currentIndex < questionIds.length
      ? new Date(startedAt.getTime() + 15_000)
      : null;

  return {
    id: String(game.id),
    userId: user.id,
    categoryId: categoryIds.get(game.category),
    usernameSnapshot: user.username,
    categoryNameSnapshot: categoryName(game.category),
    status: "ACTIVE",
    totalQuestions: questionIds.length,
    currentIndex,
    correctAnswers: answers.filter((answer) => answer.correct === true).length,
    score: 0,
    bestStreak: 0,
    startedAt,
    questionExpiresAt: expiry,
    questions: {
      create: questionIds.map((questionId, position) =>
        makeGameQuestion(
          database.questionById.get(questionId),
          answers[position],
          position,
          game.category,
        ),
      ),
    },
  };
}

function buildFinishedGame(result, database, categoryIds) {
  const user = database.userById.get(String(result.userId));
  const answers = result.answers;
  const total = Number(result.total);
  const durationSeconds = Math.max(0, Number(result.duration) || 0);
  const finishedAt = toDate(result.finishedAt, `La fecha del resultado ${result.id}`);
  const status = result.status === "abandoned" ? "ABANDONED" : "COMPLETED";

  return {
    id: String(result.id),
    userId: user.id,
    categoryId: categoryIds.get(result.category),
    usernameSnapshot: result.username || user.username,
    categoryNameSnapshot: categoryName(result.category),
    status,
    totalQuestions: total,
    currentIndex: answers.length,
    correctAnswers: Number(result.correct) || 0,
    score: Number(result.score) || 0,
    bestStreak: Number(result.bestStreak) || 0,
    durationSeconds,
    startedAt: new Date(finishedAt.getTime() - durationSeconds * 1000),
    finishedAt,
    questions: {
      create: answers.map((answer, position) => {
        const question = database.questionById.get(String(answer.questionId));
        return makeGameQuestion(question, answer, position, result.category);
      }),
    },
  };
}

async function importLegacyData(database) {
  const { prisma } = await import("../src/lib/prisma.js");

  try {
    return await prisma.$transaction(
      async (transaction) => {
        const [userCount, categoryCount, questionCount, gameCount] = await Promise.all([
          transaction.user.count(),
          transaction.category.count(),
          transaction.question.count(),
          transaction.game.count(),
        ]);

        if (userCount + categoryCount + questionCount + gameCount > 0) {
          throw new Error(
            "La base destino ya tiene datos. Se canceló la importación para evitar mezclar registros.",
          );
        }

        const categoryIds = new Map();

        for (const slug of database.categorySlugs) {
          const category = await transaction.category.create({
            data: { slug, name: categoryName(slug) },
            select: { id: true },
          });
          categoryIds.set(slug, category.id);
        }

        const userIds = new Set();

        for (const user of database.users) {
          const role = user.role === "admin" ? "ADMIN" : "USER";
          await transaction.user.create({
            data: {
              id: user.id,
              username: user.username,
              email: user.email,
              passwordHash: user.password,
              passwordSalt: user.sal,
              role,
            },
          });
          userIds.add(user.id);
        }

        const bankQuestionIds = new Set(
          bancoPreguntasInicial.map((question) => String(question.id)),
        );

        for (const question of database.questions) {
          const id = String(question.id);
          const seedKey = bankQuestionIds.has(id)
            ? `bank-question:${id}`
            : null;

          await transaction.question.create({
            data: {
              id,
              seedKey,
              categoryId: categoryIds.get(question.category),
              prompt: question.question,
              points: Number(question.points) || 10,
              options: {
                create: question.options.map((text, position) => ({
                  text,
                  position,
                  isCorrect: position === question.correctIndex,
                })),
              },
            },
          });
        }

        for (const game of database.activeGames) {
          await transaction.game.create({
            data: buildActiveGame(game, database, categoryIds),
          });
        }

        for (const result of database.results) {
          await transaction.game.create({
            data: buildFinishedGame(result, database, categoryIds),
          });
        }

        return {
          users: userIds.size,
          categories: categoryIds.size,
          questions: database.questions.length,
          activeGames: database.activeGames.length,
          results: database.results.length,
          answerRows: database.answerCount,
          legacySessionsSkipped: database.sessionCount,
        };
      },
      { maxWait: 10_000, timeout: 120_000 },
    );
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  const database = JSON.parse(await readFile(legacyFile, "utf8"));
  const summary = validateLegacyDatabase(database);
  const report = {
    users: summary.users.length,
    categories: summary.categorySlugs.size,
    questions: summary.questions.length,
    activeGames: summary.activeGames.length,
    results: summary.results.length,
    answerRows: summary.answerCount,
    legacySessionsSkipped: database.sessionCount,
  };

  if (process.argv.includes("--dry-run")) {
    console.log("Previsualización OK. No se conectó a MySQL ni se insertaron datos.");
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log("Importando datos de db.json en una transacción...");
  const imported = await importLegacyData(summary);
  console.log("Importación completada:");
  console.log(JSON.stringify(imported, null, 2));
}

main().catch((error) => {
  console.error("No se pudo importar db.json:", error);
  process.exitCode = 1;
});