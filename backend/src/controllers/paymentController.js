const pool = require('../config/database');

// Add card for user
exports.addCard = async (req, res) => {
  const userId = req.user.userId;
  const { cardNumber, expiryDate, cvv } = req.body;

  try {
    await pool.query(
      'CALL add_card_info($1, $2, $3, $4)',
      [userId, cardNumber, expiryDate, cvv]
    );
    res.status(201).json({ message: 'Card added successfully' });
  } catch (error) {
    console.error('Add card error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Update card for user
exports.updateCard = async (req, res) => {
  const userId = req.user.userId;
  const { cardNumber, expiryDate, cvv } = req.body;

  try {
    await pool.query(
      'CALL update_card_info($1, $2, $3, $4)',
      [userId, cardNumber, expiryDate, cvv]
    );
    res.status(200).json({ message: 'Card updated successfully' });
  } catch (error) {
    console.error('Update card error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get user's card
exports.getCard = async (req, res) => {
  const userId = req.user.userId;

  try {
    const result = await pool.query(
      'SELECT * FROM get_user_card_info($1)',
      [userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'No card found' });
    }
    
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Get card error:', error);
    res.status(500).json({ error: error.message });
  }
};
