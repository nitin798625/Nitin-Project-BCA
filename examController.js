const Exam = require('../models/Exam');
const Question = require('../models/Question');
const Result = require('../models/Result');
const User = require('../models/User');

// Create a new exam
exports.createExam = async (req, res) => {
  try {
    const { title, description, duration, totalMarks, passingMarks, negativeMarking, negativeMarkingValue, category, isActive } = req.body;
    
    const exam = await Exam.create({
      title,
      description,
      duration,
      totalMarks,
      passingMarks,
      negativeMarking,
      negativeMarkingValue,
      category,
      isActive,
      createdBy: req.user._id
    });

    res.status(201).json(exam);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all exams
exports.getAllExams = async (req, res) => {
  try {
    const exams = await Exam.find({ isActive: true })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get exam by ID
exports.getExamById = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id)
      .populate('createdBy', 'name email');
    
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    res.json(exam);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get exam questions
exports.getExamQuestions = async (req, res) => {
  try {
    const questions = await Question.find({ examId: req.params.id });
    
    // For students, don't send correct answers
    if (req.user.role === 'student') {
      const questionsWithoutAnswers = questions.map(q => ({
        _id: q._id,
        examId: q.examId,
        questionText: q.questionText,
        options: q.options,
        marks: q.marks
      }));
      return res.json(questionsWithoutAnswers);
    }

    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// Get leaderboard for an exam
exports.getLeaderboard = async (req, res) => {
  try {
    const examId = req.params.id;
    
    const leaderboard = await Result.find({ examId })
      .populate('userId', 'name email')
      .sort({ score: -1, timeTaken: 1 })
      .limit(10);
    
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get analytics for an exam
exports.getExamAnalytics = async (req, res) => {
  try {
    const examId = req.params.id;
    
    // Get all results for this exam
    const results = await Result.find({ examId })
      .populate('userId', 'name email');
    
    // Calculate analytics
    const totalParticipants = results.length;
    const averageScore = totalParticipants > 0 
      ? results.reduce((sum, result) => sum + result.score, 0) / totalParticipants 
      : 0;
    
    const passCount = results.filter(result => result.score >= result.examId.passingMarks).length;
    const passPercentage = totalParticipants > 0 ? ((passCount / totalParticipants) * 100).toFixed(2) : 0;
    
    // Get score distribution
    const scoreDistribution = {
      '0-25%': 0,
      '26-50%': 0,
      '51-75%': 0,
      '76-100%': 0
    };
    
    results.forEach(result => {
      const percentage = (result.score / result.examId.totalMarks) * 100;
      
      if (percentage <= 25) {
        scoreDistribution['0-25%']++;
      } else if (percentage <= 50) {
        scoreDistribution['26-50%']++;
      } else if (percentage <= 75) {
        scoreDistribution['51-75%']++;
      } else {
        scoreDistribution['76-100%']++;
      }
    });
    
    res.json({
      totalParticipants,
      averageScore,
      passCount,
      passPercentage,
      scoreDistribution
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Submit exam - Fixed version
exports.submitExam = async (req, res) => {
  try {
    const { responses, timeTaken } = req.body;
    const examId = req.params.id;
    const userId = req.user._id;
    
    console.log('Received submission:', { examId, userId, responsesCount: responses.length, timeTaken });

    // Get exam details
    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    
    // Get all questions for this exam
    const questions = await Question.find({ examId });
    console.log('Found questions:', questions.length);

    if (questions.length === 0) {
      return res.status(400).json({ message: 'No questions found for this exam' });
    }

    let score = 0;
    const responseDetails = [];
    
    // Calculate score
    for (const response of responses) {
      const question = questions.find(q => q._id.toString() === response.questionId);
      
      if (question) {
        const isCorrect = question.correctAnswer === response.selectedOption;
        
        if (isCorrect) {
          score += question.marks;
        } else if (exam.negativeMarking && response.selectedOption !== -1) {
          // Only apply negative marking if an option was selected (not unanswered)
          score -= exam.negativeMarkingValue;
        }
        
        // Ensure score doesn't go below 0
        score = Math.max(0, score);
        
        responseDetails.push({
          questionId: response.questionId,
          selectedOption: response.selectedOption,
          isCorrect: isCorrect
        });
      }
    }
    
    // Save result
    const result = await Result.create({
      userId: userId,
      examId: examId,
      score: score,
      totalMarks: exam.totalMarks,
      responses: responseDetails,
      timeTaken: timeTaken
    });
    
    // Populate result with exam details
    const populatedResult = await Result.findById(result._id)
      .populate('examId', 'title totalMarks passingMarks')
      .populate('userId', 'name email');
    
    console.log('Exam submitted successfully. Score:', score);
    
    res.status(201).json(populatedResult);
  } catch (error) {
    console.error('Error submitting exam:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const activeStudents = await User.countDocuments();
    const ongoingExams = await Exam.countDocuments({ isActive: true });

    const results = await Result.find();
    const averageScore = results.length > 0
      ? (results.reduce((acc, result) => acc + result.score, 0) / results.length).toFixed(2)
      : 0;

    res.json({ activeStudents, ongoingExams, averageScore, serverStatus: 'Optimal' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateExam = async (req, res) => {
  try {
    const examId = req.params.id;
    const exam = await Exam.findByIdAndUpdate(examId, req.body, { new: true });
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    res.json(exam);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteExam = async (req, res) => {
  try {
    const examId = req.params.id;

    // Delete the exam
    const exam = await Exam.findByIdAndDelete(examId);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    // Delete associated questions
    await Question.deleteMany({ examId });

    // Delete associated results
    await Result.deleteMany({ examId });

    res.json({ message: 'Exam and associated data deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAiInsights = async (req, res) => {
  try {
    const aiInsights = [
      {
        id: 1,
        type: 'warning',
        message: 'Most students struggled with Q12 in JavaScript Basics - Consider revising this question',
        exam: 'JavaScript Basics',
        severity: 'High'
      },
      {
        id: 2,
        type: 'info',
        message: 'Students performed exceptionally well in React Fundamentals section',
        exam: 'React Advanced',
        severity: 'Low'
      },
      {
        id: 3,
        type: 'success',
        message: 'New coding questions are engaging students effectively',
        exam: 'Node.js Mastery',
        severity: 'Medium'
      }
    ];
    res.json(aiInsights);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getExamTypeData = async (req, res) => {
  try {
    const exams = await Exam.find();
    const examTypeData = exams.reduce((acc, exam) => {
      acc[exam.category] = (acc[exam.category] || 0) + 1;
      return acc;
    }, {});

    const labels = Object.keys(examTypeData);
    const data = Object.values(examTypeData);

    res.json({
      labels,
      datasets: [
        {
          data,
          backgroundColor: [
            '#00B4D8',
            '#8A2BE2',
            '#39FF14',
            '#FFD700'
          ],
          borderColor: '#1A1A1A',
          borderWidth: 2,
        },
      ],
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPerformanceData = async (req, res) => {
  try {
    const today = new Date();
    const last7Days = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    const results = await Result.find({ createdAt: { $gte: last7Days } });

    const labels = [];
    const examCompletions = [];
    const avgScores = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));

      const dailyResults = results.filter(result => {
        const resultDate = new Date(result.createdAt);
        return resultDate.getDate() === date.getDate() &&
               resultDate.getMonth() === date.getMonth() &&
               resultDate.getFullYear() === date.getFullYear();
      });

      examCompletions.push(dailyResults.length);
      const dailyAverage = dailyResults.length > 0
        ? (dailyResults.reduce((acc, result) => acc + result.score, 0) / dailyResults.length).toFixed(2)
        : 0;
      avgScores.push(dailyAverage);
    }

    res.json({
      labels,
      datasets: [
        {
          label: 'Exam Completions',
          data: examCompletions,
          borderColor: '#00B4D8',
          backgroundColor: 'rgba(0, 180, 216, 0.1)',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
        },
        {
          label: 'Avg. Scores',
          data: avgScores,
          borderColor: '#8A2BE2',
          backgroundColor: 'rgba(138, 43, 226, 0.1)',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
        }
      ],
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};