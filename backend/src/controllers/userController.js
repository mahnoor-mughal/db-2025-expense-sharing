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

// Check if users exist by emails
exports.checkUsersExist = async (req, res) => {
  const { emails } = req.body;

  if (!emails || !Array.isArray(emails)) {
    return res.status(400).json({ error: 'Emails array is required' });
  }

  try {
    const results = await Promise.all(
      emails.map(async (email) => {
        const result = await pool.query(
          'SELECT * FROM get_user_by_email($1)',
          [email]
        );
        return {
          email,
          exists: result.rows.length > 0,
          userId: result.rows[0]?.user_id
        };
      })
    );

    res.json({ success: true, results });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check users' });
  }
};
