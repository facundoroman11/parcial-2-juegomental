export function createGame({ id, userId, category, questionIds, started = Date.now() }) {
  return { id, userId, category, questionIds, started };
}
