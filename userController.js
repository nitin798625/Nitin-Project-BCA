const User = require('../models/User');
const Result = require('../models/Result');

const Exam = require('../models/Exam');
const Question = require('../models/Question');

exports.deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    // Delete the user
    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete associated results
    await Result.deleteMany({ userId });

    res.json({ message: 'User and associated data deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');

    const usersWithExamCount = await Promise.all(users.map(async (user) => {
      const examsTaken = await Result.countDocuments({ userId: user._id });
      return {
        ...user.toObject(),
        examsTaken,
      };
    }));

    res.json(usersWithExamCount);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getStudentDashboardData = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get user profile
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get all results for the user
    const results = await Result.find({ userId }).populate('examId', 'name category').sort({ createdAt: -1 });

    // Calculate stats
    const examsTaken = results.length;
    const averageScore = examsTaken > 0
      ? (results.reduce((acc, result) => acc + result.score, 0) / examsTaken).toFixed(2)
      : 0;

    // Get upcoming exams
    const allExams = await Exam.find({ isActive: true });
    const takenExamIds = results.map(result => result.examId._id.toString());
    const upcomingExams = allExams.filter(exam => !takenExamIds.includes(exam._id.toString()));

    // Get recent results
    const recentResults = results.slice(0, 5);

    // Get performance data
    const performanceData = {
      labels: results.map(r => new Date(r.createdAt).toLocaleDateString()).reverse(),
      datasets: [
        {
          label: 'Your Score Trend',
          data: results.map(r => r.score).reverse(),
          borderColor: '#00B4D8',
          backgroundColor: 'rgba(0, 180, 216, 0.1)',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#00B4D8',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 6,
        },
      ],
    };

    // Get skill distribution data
    const skillDistribution = results.reduce((acc, result) => {
      const category = result.examId.category;
      if (!acc[category]) {
        acc[category] = { totalScore: 0, count: 0 };
      }
      acc[category].totalScore += result.score;
      acc[category].count++;
      return acc;
    }, {});

    const skillDistributionData = {
      labels: Object.keys(skillDistribution),
      datasets: [
        {
          data: Object.values(skillDistribution).map(skill => (skill.totalScore / skill.count).toFixed(2)),
          backgroundColor: [
            '#00B4D8',
            '#39FF14',
            '#FF2E92',
            '#FFD700',
            '#8A2BE2'
          ],
          borderColor: '#1A1A1A',
          borderWidth: 2,
        },
      ],
    };

    res.json({
      studentData: {
        name: user.name,
        examsTaken,
        averageScore,
        rank: 45, // Dummy data
        streak: 7, // Dummy data
      },
      upcomingExams,
      recentResults,
      performanceData,
      skillDistributionData,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const results = await Result.find({ userId })
      .populate('examId', 'name totalMarks passingMarks')
      .sort({ createdAt: -1 });

    res.json({ user, results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
    try {
        console.log('Request Body:', req.body);
        console.log('Request File:', req.file);

        const userId = req.user._id;
        const { name, email, phone, dateOfBirth } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.name = name || user.name;
        user.email = email || user.email;
        user.phone = phone || user.phone;
        user.dateOfBirth = dateOfBirth || user.dateOfBirth;

        if (req.file) {
            // Replace backslashes with forward slashes for URL compatibility
            const filePath = req.file.path.replace(/\\/g, "/");
            user.profilePicture = filePath;
        }

        const updatedUser = await user.save();
        console.log('Updated User:', updatedUser);

        const results = await Result.find({ userId })
            .populate('examId', 'name totalMarks passingMarks')
            .sort({ createdAt: -1 });

        res.json({ user: updatedUser, results });
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ message: error.message });
    }
};