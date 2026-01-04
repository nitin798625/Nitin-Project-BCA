const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
  addQuestion,
  getQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion
} = require('../controllers/questionController');

router.post('/', auth, roleCheck(['admin', 'student']), addQuestion);
router.get('/question/:id', auth, getQuestionById);
router.get('/:examId', auth, getQuestions);
router.put('/:id', auth, roleCheck(['admin', 'student']), updateQuestion);
router.delete('/:id', auth, roleCheck(['admin', 'student']), deleteQuestion);

module.exports = router;