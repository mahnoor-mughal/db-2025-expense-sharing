const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authMiddleware);

// GET /api/users/friends - Get user's friends
router.get('/friends', userController.getFriends);

// POST /api/users/friends - Add friend
router.post('/friends', userController.addFriend);

// DELETE /api/users/friends - Remove friend
router.delete('/friends', userController.removeFriend);

module.exports = router;
