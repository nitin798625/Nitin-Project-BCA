const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
  createExam,
  getAllExams,
  getExamById,
  getExamQuestions,
  submitExam,
  getLeaderboard,
  getExamAnalytics,
  deleteExam,
  updateExam
} = require('../controllers/examController');

router.post('/create', auth, roleCheck(['admin']), createExam);
router.get('/', auth, getAllExams);
router.get('/:id', auth, getExamById);
router.get('/:id/questions', auth, getExamQuestions);
router.post('/:id/submit', auth, roleCheck(['student', 'admin']), submitExam);
router.get('/:id/leaderboard', auth, getLeaderboard);
router.get('/:id/analytics', auth, roleCheck(['admin']), getExamAnalytics);
router.delete('/:id', auth, roleCheck(['admin']), deleteExam);
router.put('/:id', auth, roleCheck(['admin']), updateExam);

module.exports = router;