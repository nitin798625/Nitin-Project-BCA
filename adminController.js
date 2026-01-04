const User = require('../models/User');
const Exam = require('../models/Exam');
const Result = require('../models/Result');

exports.getDashboardStats = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalExams = await Exam.countDocuments();
    const allResults = await Result.find();
    const totalResults = allResults.length;

    const totalMarksSum = allResults.reduce((sum, result) => sum + result.totalMarks, 0);
    const scoreSum = allResults.reduce((sum, result) => sum + result.score, 0);
    const averageScore = totalMarksSum > 0 ? ((scoreSum / totalMarksSum) * 100).toFixed(2) : 0;

    // Performance data (results over time)
    const resultsByDate = allResults.reduce((acc, result) => {
      const date = new Date(result.createdAt).toLocaleDateString();
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    const performanceData = {
      labels: Object.keys(resultsByDate),
      datasets: [
        {
          label: 'Exams Taken per Day',
          data: Object.values(resultsByDate),
          borderColor: '#00B4D8',
          backgroundColor: 'rgba(0, 180, 216, 0.2)',
          fill: true,
          tension: 0.4,
        },
      ],
    };

    // Exam type distribution
    const exams = await Exam.find();
    const examTypeDistribution = exams.reduce((acc, exam) => {
        acc[exam.category] = (acc[exam.category] || 0) + 1;
        return acc;
    }, {});

    const examTypeData = {
        labels: Object.keys(examTypeDistribution),
        datasets: [
            {
                data: Object.values(examTypeDistribution),
                backgroundColor: [
                    '#00B4D8',
                    '#39FF14',
                    '#FF2E92',
                    '#FFD700',
                    '#8A2BE2'
                  ],
                  borderColor: '#1A1A1A',
                  borderWidth: 2,
            }
        ]
    };

    res.json({
      stats: {
        activeStudents: totalStudents,
        ongoingExams: totalExams, // Simplified to total exams
        averageScore: averageScore,
        serverStatus: 'Optimal' // Dummy data
      },
      performanceData,
      examTypeData,
      aiInsights: [ // Dummy data for now
        { id: 1, exam: 'Physics 101', severity: 'High', message: 'High failure rate detected. Consider reviewing question difficulty.', type: 'warning' },
        { id: 2, exam: 'Math Basics', severity: 'Medium', message: 'Average score is dropping. May indicate a need for prerequisite review.', type: 'info' },
        { id: 3, exam: 'History Final', severity: 'Low', message: 'Excellent performance across the board. Well done!', type: 'success' },
      ]
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
