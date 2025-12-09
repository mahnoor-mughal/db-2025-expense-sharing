const pool = require('../config/database');

// Create group
exports.createGroup = async (req, res) => {
  const userId = req.user.userId;
  const { groupName, description } = req.body;

  try {
    console.log('Creating group:', { groupName, userId, description });
    
    // Use direct INSERT instead of stored procedure to avoid trigger issues
    console.log('Step 1: Inserting into groups table...');
    const groupResult = await pool.query(
      `INSERT INTO groups(group_name, created_by, description)
       VALUES($1, $2, $3)
       RETURNING group_id`,
      [groupName, userId, description || null]
    );
    
    const groupId = groupResult.rows[0].group_id;
    console.log('Step 1 SUCCESS: Group created with ID:', groupId);
    
    // Add creator as member
    console.log('Step 2: Adding creator as member...');
    await pool.query(
      `INSERT INTO members(group_id, user_id)
       VALUES($1, $2)`,
      [groupId, userId]
    );
    console.log('Step 2 SUCCESS: Member added');

    res.status(201).json({ success: true, message: 'Group created successfully' });
  } catch (error) {
    console.error('❌ Error creating group:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ error: 'Failed to create group', details: error.message });
  }
};

// Get user's groups
exports.getUserGroups = async (req, res) => {
  const userId = req.user.userId;

  try {
    const result = await pool.query(
      `SELECT g.group_id, g.group_name, g.description, g.created_at, g.created_by
       FROM groups g
       JOIN members m ON g.group_id = m.group_id
       WHERE m.user_id = $1 AND g.deleted_at IS NULL AND m.deleted_at IS NULL
       ORDER BY g.created_at DESC`,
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
    res.status(500).json({ error: 'Failed to delete group' });
  }
};
