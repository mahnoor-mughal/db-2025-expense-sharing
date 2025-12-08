const pool = require('../config/database');

// Get all user's expenses across all groups
exports.getAllUserExpenses = async (req, res) => {
  const userId = req.user.userId;

  try {
    const result = await pool.query(
      `SELECT e.expense_id, e.group_id, g.group_name, e.description, e.amount, 
              e.paid_by, u.username as payer_name, e.expense_date
       FROM expenses e
       JOIN groups g ON e.group_id = g.group_id
       JOIN users u ON e.paid_by = u.user_id
       JOIN members m ON e.group_id = m.group_id
       WHERE m.user_id = $1 AND e.deleted_at IS NULL AND g.deleted_at IS NULL AND m.deleted_at IS NULL
       ORDER BY e.expense_date DESC`,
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
      'SELECT expense_id FROM expenses WHERE group_id = $1 AND paid_by = $2 ORDER BY created_at DESC LIMIT 1',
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
