
export function createGame({
  id,
  userId,
  category,
  questionIds,
  started = Date.now(),
  currentIndex = 0,
  answers = [],
  questionExpiresAt = started + 15000,
  updatedAt = started
}) {
  return {
    id,
    userId,
    category,
    questionIds,
    started,
    currentIndex,
    answers,
    questionExpiresAt,
    updatedAt
  };
}
