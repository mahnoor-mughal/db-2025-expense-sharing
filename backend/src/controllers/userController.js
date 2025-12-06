const pool = require('../config/database');

// Get user friends
exports.getFriends = async (req, res) => {
  const userId = req.user.userId;

  try {
    const result = await pool.query(
      'SELECT * FROM get_friends($1)',
      [userId]
    );

    res.json({ success: true, friends: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch friends' });
  }
};

// Add friend
exports.addFriend = async (req, res) => {
  const userId = req.user.userId;
  const { friendEmail } = req.body;

  try {
    await pool.query(
      'CALL add_friend($1, $2)',
      [userId, friendEmail]
    );

    res.json({ success: true, message: 'Friend added successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Failed to add friend' });
  }
};

// Remove friend
exports.removeFriend = async (req, res) => {
  const userId = req.user.userId;
  const { friendEmail } = req.body;

  try {
    await pool.query(
      'CALL remove_friend($1, $2)',
      [userId, friendEmail]
    );

    res.json({ success: true, message: 'Friend removed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Failed to remove friend' });
  }
};
