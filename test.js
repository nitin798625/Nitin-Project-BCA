// routes/test.js
const express = require('express');
const router = express.Router();
const { getDashboardStats, getPerformanceData, getExamTypeData, getAiInsights } = require('../controllers/examController');
const { getStudentDashboardData } = require('../controllers/userController');

router.get('/', (req, res) => {
    res.json({ message: 'Test route works!' });
});

router.get('/stats', getDashboardStats);
router.get('/performance-data', getPerformanceData);
router.get('/exam-type-data', getExamTypeData);
router.get('/ai-insights', getAiInsights);
router.get('/student-dashboard-data', getStudentDashboardData);

// Make sure this is the last line in the file
module.exports = router;