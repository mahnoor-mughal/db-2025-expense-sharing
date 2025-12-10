const pool = require('../config/database');

// Get all user's expenses across all groups
exports.getAllUserExpenses = async (req, res) => {
  const userId = req.user.userId;

  try {
    const result = await pool.query(
      'SELECT * FROM get_all_user_expenses($1)',
      [userId]
    );

    res.json({ success: true, expenses: result.rows });
  } catch (error) {
    console.error('Error fetching all user expenses:', error);
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
};

// Add expense
exports.addExpense = async (req, res) => {
  const userId = req.user.userId;
  const { groupId, amount, description } = req.body;

  try {
    // Add expense
    await pool.query(
      'CALL add_expense($1, $2, $3, $4)',
      [groupId, amount, userId, description || null]
    );

    // Get the newly created expense ID
    const expenseResult = await pool.query(
      'SELECT * FROM get_latest_expense($1, $2)',
      [groupId, userId]
    );

    const expenseId = expenseResult.rows[0]?.expense_id;

    // Update balances
    if (expenseId) {
      await pool.query(
        'CALL update_balance_after_expense($1, $2)',
        [groupId, expenseId]
      );
    }

    res.status(201).json({ 
      success: true, 
      message: 'Expense added and balances updated',
      expenseId 
    });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Failed to add expense' });
  }
};

// Get group expenses
exports.getGroupExpenses = async (req, res) => {
  const { groupId } = req.params;

  try {
    const result = await pool.query(
      'SELECT * FROM get_all_group_expenses($1)',
      [groupId]
    );

    res.json({ success: true, expenses: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
};

// Get user expenses in group
exports.getUserExpenses = async (req, res) => {
  const userId = req.user.userId;
  const { groupId } = req.params;

  try {
    const result = await pool.query(
      'SELECT * FROM get_group_expenses($1, $2)',
      [userId, groupId]
    );

    res.json({ success: true, expenses: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user expenses' });
  }
};

// Edit expense
exports.editExpense = async (req, res) => {
  const { expenseId } = req.params;
  const { amount, description } = req.body;

  try {
    await pool.query(
      'CALL edit_expense($1, $2, $3)',
      [expenseId, amount || null, description || null]
    );

    res.json({ success: true, message: 'Expense updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Failed to update expense' });
  }
};

// Delete expense
exports.deleteExpense = async (req, res) => {
  const { expenseId } = req.params;

  try {
    await pool.query('CALL remove_expense($1)', [expenseId]);
    res.json({ success: true, message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete expense' });
  }
};

// Get user balance in group
exports.getUserBalance = async (req, res) => {
  const userId = req.user.userId;
  const { groupId } = req.params;

  try {
    const result = await pool.query(
      'SELECT * FROM get_user_balance($1, $2)',
      [userId, groupId]
    );

    res.json({ success: true, balances: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch balance' });
  }
};

// Get group balances
exports.getGroupBalances = async (req, res) => {
  const { groupId } = req.params;

  try {
    const result = await pool.query(
      'SELECT * FROM get_group_balances($1)',
      [groupId]
    );

    res.json({ success: true, balances: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch group balances' });
  }
};

// Get overall balance summary for user
exports.getOverallBalanceSummary = async (req, res) => {
  const userId = req.user.userId;

  try {
    const result = await pool.query(
      'SELECT * FROM get_overall_balance_summary($1)',
      [userId]
    );

    const summary = result.rows[0] || { 
      total_you_owe: 0, 
      total_youre_owed: 0, 
      net_balance: 0 
    };

    res.json({ success: true, summary });
  } catch (error) {
    console.error('Error fetching balance summary:', error);
    res.status(500).json({ error: 'Failed to fetch balance summary' });
  }
};

// Get all transactions for a user
exports.getAllTransactions = async (req, res) => {
  const userId = req.user.userId;

  try {
    const result = await pool.query(
      'SELECT * FROM get_all_user_transactions($1)',
      [userId]
    );

    res.json({ success: true, transactions: result.rows });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
};
