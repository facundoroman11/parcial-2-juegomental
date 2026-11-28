export function createQuestion(question) {
  return {
    ...question,
    points: question.points || 10
  };
}
