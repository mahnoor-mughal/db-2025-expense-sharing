const pool = require('../config/database');

// Create group
exports.createGroup = async (req, res) => {
  const userId = req.user.userId;
  const { groupName, description, memberEmails } = req.body;

  try {
    // Create the group
    await pool.query(
      'CALL create_group($1, $2, $3)',
      [groupName, userId, description || null]
    );

    // If memberEmails are provided, add them to the group
    if (memberEmails && Array.isArray(memberEmails) && memberEmails.length > 0) {
      // Get the newly created group ID
      const groupResult = await pool.query(
        'SELECT * FROM get_latest_group_by_creator($1, $2)',
        [groupName, userId]
      );
      
      const groupId = groupResult.rows[0]?.group_id;
      
      if (groupId) {
        // Get user IDs for the emails
        const userIds = [];
        for (const email of memberEmails) {
          const userResult = await pool.query(
            'SELECT * FROM get_user_by_email($1)',
            [email]
          );
          if (userResult.rows.length > 0) {
            userIds.push(userResult.rows[0].user_id);
          }
        }

        // Add members to the group
        if (userIds.length > 0) {
          await pool.query(
            'CALL edit_group_details($1, NULL, $2, $3)',
            [groupId, userIds, 'ADD']
          );
        }
      }
    }

    res.status(201).json({ success: true, message: 'Group created successfully' });
  } catch (error) {
    console.error('❌ Error creating group:', error.message);
    res.status(500).json({ error: 'Failed to create group', details: error.message });
  }
};

// Get user's groups
exports.getUserGroups = async (req, res) => {
  const userId = req.user.userId;

  try {
    const result = await pool.query(
      'SELECT * FROM get_user_groups($1)',
      [userId]
    );

    res.json({ success: true, groups: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch groups' });
  }
};

// Get group members
exports.getGroupMembers = async (req, res) => {
  const { groupId } = req.params;

  try {
    const result = await pool.query(
      'SELECT * FROM get_group_members($1)',
      [groupId]
    );

    res.json({ success: true, members: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch group members' });
  }
};

// Edit group
exports.editGroup = async (req, res) => {
  const { groupId } = req.params;
  const { groupName, userIds, action } = req.body;

  try {
    await pool.query(
      'CALL edit_group_details($1, $2, $3, $4)',
      [groupId, groupName || null, userIds || null, action || null]
    );

    res.json({ success: true, message: 'Group updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Failed to update group' });
  }
};

// Delete group
exports.deleteGroup = async (req, res) => {
  const { groupId } = req.params;

  try {
    await pool.query('CALL remove_group($1)', [groupId]);
    res.json({ success: true, message: 'Group deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting group:', error.message);
    res.status(500).json({ error: 'Failed to delete group', details: error.message });
  }
};
