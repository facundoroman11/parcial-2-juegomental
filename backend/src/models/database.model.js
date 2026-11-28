export function createEmptyDatabase(initialQuestions = []) {
  return {
    users: [],
    sessions: [],
    games: [],
    results: [],
    questions: initialQuestions
  };
}
