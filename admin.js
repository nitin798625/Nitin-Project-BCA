const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const { getDashboardStats } = require('../controllers/adminController');

// @route   GET api/admin/stats
// @desc    Get stats for admin dashboard
// @access  Private (Admin)
router.get('/stats', [auth, roleCheck(['admin'])], getDashboardStats);

module.exports = router;
