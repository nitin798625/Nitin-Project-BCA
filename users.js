const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const upload = require('../middleware/upload');
const {
  getProfile,
  updateProfile,
  getAllUsers,
  deleteUser
} = require('../controllers/userController');

router.get('/profile', auth, getProfile);
router.put('/profile', auth, upload, updateProfile);
router.get('/', auth, roleCheck(['admin']), getAllUsers);
router.delete('/:id', auth, roleCheck(['admin']), deleteUser);

module.exports = router;