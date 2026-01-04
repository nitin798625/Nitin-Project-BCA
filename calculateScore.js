const Question = require('../models/Question');

const calculateScore = async (responses) => {
  let score = 0;
  let totalMarks = 0;
  const detailedResponses = [];

  for (const response of responses) {
    const question = await Question.findById(response.questionId);
    if (question) {
      totalMarks += question.marks;
      const isCorrect = question.correctAnswer === response.selectedOption;
      if (isCorrect) {
        score += question.marks;
      }
      detailedResponses.push({
        questionId: response.questionId,
        selectedOption: response.selectedOption,
        isCorrect,
      });
    }
  }

  return { score, totalMarks, detailedResponses };
};

module.exports = calculateScore;
