const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authMiddleware);

// POST /api/expenses - Add new expense
router.post('/', expenseController.addExpense);

// GET /api/expenses/all - Get all user's expenses across all groups
router.get('/all', expenseController.getAllUserExpenses);

// GET /api/expenses/group/:groupId - Get all expenses in group
router.get('/group/:groupId', expenseController.getGroupExpenses);

// GET /api/expenses/user/:groupId - Get user's expenses in group
router.get('/user/:groupId', expenseController.getUserExpenses);

// GET /api/expenses/balance/:groupId - Get user's balance in group
router.get('/balance/:groupId', expenseController.getUserBalance);

// GET /api/expenses/balances/:groupId - Get all balances in group
router.get('/balances/:groupId', expenseController.getGroupBalances);

// GET /api/expenses/summary - Get overall balance summary for user
router.get('/summary', expenseController.getOverallBalanceSummary);

// GET /api/expenses/transactions - Get all transactions for user
router.get('/transactions', expenseController.getAllTransactions);

// PUT /api/expenses/:expenseId - Edit expense
router.put('/:expenseId', expenseController.editExpense);

// DELETE /api/expenses/:expenseId - Delete expense
router.delete('/:expenseId', expenseController.deleteExpense);

module.exports = router;
