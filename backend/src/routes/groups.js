const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groupController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authMiddleware);

// POST /api/groups - Create new group
router.post('/', groupController.createGroup);

// GET /api/groups - Get user's groups
router.get('/', groupController.getUserGroups);

// GET /api/groups/:groupId/members - Get group members
router.get('/:groupId/members', groupController.getGroupMembers);

// PUT /api/groups/:groupId - Edit group
router.put('/:groupId', groupController.editGroup);

// DELETE /api/groups/:groupId - Delete group
router.delete('/:groupId', groupController.deleteGroup);

module.exports = router;
