const Result = require('../models/Result');
const Question = require('../models/Question');
const calculateScore = require('../utils/calculateScore');

// Get all results for the logged-in student
exports.getResults = async (req, res) => {
  try {
    const results = await Result.find({ userId: req.user.id }).populate('examId', ['title']);
    res.json(results);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @route   POST api/results
// @desc    Submit a result for an exam
// @access  Private
exports.submitResult = async (req, res) => {
  const { examId, responses, timeTaken } = req.body;
  const userId = req.user.id;

  try {
    const { score, totalMarks, detailedResponses } = await calculateScore(responses);

    const newResult = new Result({
      userId,
      examId,
      score,
      totalMarks,
      responses: detailedResponses,
      timeTaken,
    });

    const result = await newResult.save();
    res.json(result);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Get a single result by ID
exports.getResultById = async (req, res) => {
  try {
    const result = await Result.findById(req.params.id).populate('examId', ['title', 'passingMarks']);
    if (!result) {
      return res.status(404).json({ msg: 'Result not found' });
    }

    const questions = await Question.find({ examId: result.examId._id });
    if (!result) {
      return res.status(404).json({ msg: 'Result not found' });
    }
    res.json({ result, questions });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Result not found' });
    }
    res.status(500).send('Server Error');
  }
};
