const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes require authentication
router.post('/', authMiddleware, paymentController.addCard);
router.put('/', authMiddleware, paymentController.updateCard);
router.get('/', authMiddleware, paymentController.getCard);

module.exports = router;
