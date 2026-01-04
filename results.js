const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getResults, getResultById, submitResult } = require('../controllers/resultController');

// @route   GET api/results
// @desc    Get all results for a student
// @access  Private
router.get('/', auth, getResults);

// @route   POST api/results
// @desc    Submit a result
// @access  Private
router.post('/', auth, submitResult);

// @route   GET api/results/:id
// @desc    Get a single result by ID
// @access  Private
router.get('/:id', auth, getResultById);

module.exports = router;
