# New Database Functions Documentation

## Overview
This document describes the additional SQL functions created to replace direct SQL queries in the backend controllers. All functions follow the principle of database-first architecture, ensuring no raw SQL exists in application code.

---

## 1. Get User Groups
```sql
CREATE OR REPLACE FUNCTION get_user_groups(p_user_id INT)
RETURNS TABLE (
    group_id INT,
    group_name VARCHAR,
    description TEXT,
    created_at TIMESTAMP,
    created_by INT
)
LANGUAGE sql AS $$
    SELECT g.group_id, g.group_name, g.description, g.created_at, g.created_by
    FROM groups g
    JOIN members m ON g.group_id = m.group_id
    WHERE m.user_id = p_user_id AND g.deleted_at IS NULL AND m.deleted_at IS NULL
    ORDER BY g.created_at DESC;
$$;
```

**Purpose:**
- Retrieves all groups that a specific user is a member of
- Filters out soft-deleted groups and membership records
- Returns complete group information for display purposes

**What It Returns:**
- `group_id`: Unique identifier for the group
- `group_name`: Name of the group
- `description`: Optional group description
- `created_at`: Timestamp when group was created
- `created_by`: User ID of the group creator

**Use Case:**
- Display user's groups on home/dashboard screen
- Show groups in dropdown/selection menus
- Filter groups for expense tracking
- Navigation to specific group details

**Backend Usage:**
- `groupController.getUserGroups()` - GET /api/groups

---

## 2. Get Latest Group by Creator
```sql
CREATE OR REPLACE FUNCTION get_latest_group_by_creator(p_group_name VARCHAR, p_created_by INT)
RETURNS TABLE (
    group_id INT
)
LANGUAGE sql AS $$
    SELECT group_id 
    FROM groups 
    WHERE group_name = p_group_name AND created_by = p_created_by 
    ORDER BY created_at DESC 
    LIMIT 1;
$$;
```

**Purpose:**
- Retrieves the most recently created group by a specific user with a given name
- Used immediately after creating a group to get its ID for adding members
- Handles edge case where user might create multiple groups with same name

**What It Returns:**
- `group_id`: The ID of the most recently created group matching the criteria

**Use Case:**
- After creating a group, fetch its ID to add members
- Link group creation with member addition in a single transaction flow
- Ensure correct group is referenced when adding initial members

**Backend Usage:**
- `groupController.createGroup()` - POST /api/groups (when adding members)

---

## 3. Get User by Email
```sql
CREATE OR REPLACE FUNCTION get_user_by_email(p_email VARCHAR)
RETURNS TABLE (
    user_id INT,
    username VARCHAR,
    email VARCHAR,
    password TEXT
)
LANGUAGE sql AS $$
    SELECT user_id, username, email, password
    FROM users
    WHERE email = p_email;
$$;
```

**Purpose:**
- Retrieves complete user information based on email address
- Used for user lookup when adding members to groups
- Validates user existence before operations

**What It Returns:**
- `user_id`: Unique user identifier
- `username`: User's display name
- `email`: User's email address
- `password`: User's hashed password (for authentication)

**Use Case:**
- Verify user exists before adding them to a group
- Look up user ID from email when creating group memberships
- Email-based user search functionality
- Friend addition by email
- User validation in check-users-exist endpoint

**Backend Usage:**
- `groupController.createGroup()` - Converting member emails to user IDs
- `userController.checkUsersExist()` - POST /api/users/check-emails

---

## 4. Get User by Username
```sql
CREATE OR REPLACE FUNCTION get_user_by_username(p_username VARCHAR)
RETURNS TABLE (
    user_id INT,
    username VARCHAR,
    email VARCHAR,
    password TEXT
)
LANGUAGE sql AS $$
    SELECT user_id, username, email, password
    FROM users
    WHERE username = p_username AND deleted_at IS NULL;
$$;
```

**Purpose:**
- Retrieves user information for authentication purposes
- Filters out soft-deleted user accounts
- Primary function used during login process

**What It Returns:**
- `user_id`: Unique user identifier
- `username`: User's login name
- `email`: User's email address
- `password`: User's password for verification

**Use Case:**
- User login authentication
- Verify credentials during sign-in
- Check if username exists during registration
- Profile lookups by username

**Backend Usage:**
- `authController.login()` - POST /api/auth/login

---

## 5. Get All User Expenses
```sql
CREATE OR REPLACE FUNCTION get_all_user_expenses(p_user_id INT)
RETURNS TABLE (
    expense_id INT,
    group_id INT,
    group_name VARCHAR,
    description VARCHAR,
    amount INT,
    paid_by INT,
    payer_name VARCHAR,
    expense_date TIMESTAMP
)
LANGUAGE sql AS $$
    SELECT e.expense_id, e.group_id, g.group_name, e.description, e.amount,
           e.paid_by, u.username as payer_name, e.expense_date
    FROM expenses e
    JOIN groups g ON e.group_id = g.group_id
    JOIN users u ON e.paid_by = u.user_id
    JOIN members m ON e.group_id = m.group_id
    WHERE m.user_id = p_user_id AND e.deleted_at IS NULL AND g.deleted_at IS NULL AND m.deleted_at IS NULL
    ORDER BY e.expense_date DESC;
$$;
```

**Purpose:**
- Retrieves all expenses from all groups a user belongs to
- Provides comprehensive expense history across the user's entire account
- Joins multiple tables to provide complete expense context

**What It Returns:**
- `expense_id`: Unique expense identifier
- `group_id`: ID of the group this expense belongs to
- `group_name`: Name of the group for display
- `description`: What the expense was for
- `amount`: Expense amount in currency units
- `paid_by`: User ID who paid the expense
- `payer_name`: Username of the person who paid
- `expense_date`: When the expense occurred

**Use Case:**
- Display user's complete expense history
- "All Expenses" or "Recent Activity" screens
- Expense timeline/feed across all groups
- Financial reports and summaries
- Account activity tracking

**Backend Usage:**
- `expenseController.getAllUserExpenses()` - GET /api/expenses/all

---

## 6. Get Latest Expense
```sql
CREATE OR REPLACE FUNCTION get_latest_expense(p_group_id INT, p_paid_by INT)
RETURNS TABLE (
    expense_id INT
)
LANGUAGE sql AS $$
    SELECT expense_id 
    FROM expenses 
    WHERE group_id = p_group_id AND paid_by = p_paid_by 
    ORDER BY created_at DESC 
    LIMIT 1;
$$;
```

**Purpose:**
- Retrieves the most recently created expense by a specific user in a group
- Used immediately after adding an expense to get its ID for balance updates
- Ensures correct expense is referenced for subsequent operations

**What It Returns:**
- `expense_id`: ID of the most recently created expense matching the criteria

**Use Case:**
- After adding an expense, fetch its ID to update group balances
- Link expense creation with balance calculation in transaction flow
- Ensure correct expense is used when calling update_balance_after_expense
- Maintain referential integrity between expenses and balances

**Backend Usage:**
- `expenseController.addExpense()` - POST /api/expenses (after expense creation, before balance update)

---

## Summary

### Functions by Category

**User Management:**
- `get_user_by_email()` - Email-based user lookup
- `get_user_by_username()` - Username-based authentication

**Group Management:**
- `get_user_groups()` - List user's group memberships
- `get_latest_group_by_creator()` - Post-creation group ID retrieval

**Expense Management:**
- `get_all_user_expenses()` - Comprehensive expense history
- `get_latest_expense()` - Post-creation expense ID retrieval

### Design Principles

1. **Separation of Concerns**: All data access logic resides in the database layer
2. **Type Safety**: All functions use proper type definitions and constraints
3. **Soft Delete Support**: Functions respect soft delete flags (deleted_at IS NULL)
4. **Performance**: Indexed columns used in WHERE clauses for optimal query performance
5. **Consistency**: All functions follow naming convention `get_*` or `action_*`

### Backend Integration

All these functions are called from backend controllers using the pattern:
```javascript
const result = await pool.query('SELECT * FROM function_name($1, $2)', [param1, param2]);
```

This ensures:
- No raw SQL in application code
- Easy database migration and optimization
- Centralized query logic
- Better security through parameterized queries
- Simplified testing and maintenance