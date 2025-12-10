-- Supabase Migration Script
-- This script sets up the WePay database schema on Supabase
-- Run this in Supabase SQL Editor

-- Drop existing tables if any (be careful in production!)
DROP TABLE IF EXISTS balance CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS card_info CASCADE;
DROP TABLE IF EXISTS expenses CASCADE;
DROP TABLE IF EXISTS members CASCADE;
DROP TABLE IF EXISTS groups CASCADE;
DROP TABLE IF EXISTS user_friends CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Create tables
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(30) UNIQUE,
    email TEXT UNIQUE,
    password TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE TABLE user_friends (
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    friend_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, friend_id),
    CONSTRAINT chk_self_frndship CHECK (user_id <> friend_id)
);

CREATE TABLE groups (
    group_id SERIAL PRIMARY KEY,
    group_name VARCHAR(30),
    created_by INT REFERENCES users(user_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_AT TIMESTAMP,
    description TEXT
);

CREATE TABLE members (
    user_id INT REFERENCES users(user_id),
    group_id INT REFERENCES groups(group_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    PRIMARY KEY (user_id, group_id)
);

CREATE TABLE expenses (
    expense_id SERIAL PRIMARY KEY,
    group_id INT REFERENCES groups(group_id),
    paid_by INT REFERENCES users(user_id),
    description VARCHAR(255),
    amount INT NOT NULL CHECK (amount > 0),
    expense_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE TABLE card_info (
    card_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    card_number VARCHAR(16) NOT NULL,
    expiry_date DATE NOT NULL,
    cvv VARCHAR(4) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transactions (
    trans_id SERIAL PRIMARY KEY,
    paid_by INT REFERENCES users(user_id),
    paid_to INT REFERENCES users(user_id),
    paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    amount INT NOT NULL CHECK (amount >0),
    group_id INT REFERENCES groups(group_id)
);

CREATE TABLE balance (
    balance_id SERIAL PRIMARY KEY,
    group_id INT REFERENCES groups(group_id),
    lender INT REFERENCES users(user_id),
    borrower INT REFERENCES users(user_id),
    amount INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT no_self_lend CHECK (lender <> borrower),
    CONSTRAINT balance_group_lender_borrower_unique UNIQUE (group_id, lender, borrower)
);

-- STORED PROCEDURES
CREATE OR REPLACE PROCEDURE add_user(
    p_username users.username%TYPE,
    p_email users.email%TYPE,
    p_password users.password%TYPE
)
LANGUAGE plpgsql
AS $$
BEGIN 
    IF EXISTS (SELECT 1 FROM users WHERE username = p_username) THEN
        RAISE EXCEPTION 'username "%" already exists. choose a different username.', p_username;
    ELSE
        INSERT INTO users(username, email, password)
        VALUES (p_username, p_email, p_password);
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE set_password(
    p_user_id users.user_id%TYPE,
    p_password users.password%TYPE
)
LANGUAGE plpgsql
AS $$
BEGIN 
    UPDATE users
    SET password = p_password
    WHERE user_id = p_user_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Password cannot be set'; 
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE update_password(
    p_user_id users.user_id%TYPE,
    p_old_pw users.password%TYPE,
    p_new_pw users.password%TYPE
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE users
    SET password = p_new_pw
    WHERE user_id = p_user_id
    AND password = p_old_pw;

    IF NOT FOUND THEN  
        RAISE EXCEPTION 'cannot update password: invalid user id or old password doesnt match';
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE add_friend(
    p_user_id users.user_id%TYPE,
    p_friend_email users.email%TYPE
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_friend_id users.user_id%TYPE;
BEGIN
    SELECT user_id INTO v_friend_id
    FROM users
    WHERE email = p_friend_email;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'User with email % not found', p_friend_email;
    END IF;

    INSERT INTO user_friends(user_id, friend_id)
    VALUES (p_user_id, v_friend_id)
    ON CONFLICT DO NOTHING;

    INSERT INTO user_friends(user_id, friend_id)
    VALUES (v_friend_id, p_user_id)
    ON CONFLICT DO NOTHING;

    RAISE NOTICE 'Friendship established between % and %', p_user_id, v_friend_id;
END;
$$;

CREATE OR REPLACE PROCEDURE remove_friend(
    p_user_id users.user_id%TYPE,
    p_friend_email users.email%TYPE
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_friend_id users.user_id%TYPE;
BEGIN
    SELECT user_id INTO v_friend_id
    FROM users
    WHERE email = p_friend_email;

    IF NOT FOUND THEN 
        RAISE EXCEPTION 'User with email % not found', p_friend_email;
    END IF;

    DELETE FROM user_friends
    WHERE user_id = p_user_id AND friend_id = v_friend_id;

    DELETE FROM user_friends
    WHERE user_id = v_friend_id AND friend_id = p_user_id;

    RAISE NOTICE 'Friend % has been removed successfully', v_friend_id;
END;
$$;

CREATE OR REPLACE PROCEDURE create_group(
    p_group_name groups.group_name%TYPE,
    p_created_by users.user_id%TYPE,
    p_description groups.description%TYPE DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
DECLARE 
    new_group_id groups.group_id%TYPE;
BEGIN
    INSERT INTO groups(group_name, created_by, description, created_at)
    VALUES(p_group_name, p_created_by, p_description, CURRENT_TIMESTAMP)
    RETURNING group_id INTO new_group_id;

    INSERT INTO members(group_id, user_id, created_at)
    VALUES (new_group_id, p_created_by, CURRENT_TIMESTAMP);

    RAISE NOTICE 'Group % created with ID % by user %', p_group_name, new_group_id, p_created_by;
END;
$$;

CREATE OR REPLACE PROCEDURE remove_group(
    p_group_id groups.group_id%TYPE
)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM groups
    WHERE group_id = p_group_id;

    RAISE NOTICE 'Group % deleted successfully.', p_group_id;
END;
$$;

CREATE OR REPLACE PROCEDURE edit_group_details (
    p_group_id   groups.group_id%TYPE,
    p_new_name   groups.group_name%TYPE DEFAULT NULL,
    p_user_ids   INT[] DEFAULT NULL,
    p_action     TEXT DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_new_name IS NOT NULL THEN
        IF EXISTS (SELECT 1 FROM groups WHERE group_name = p_new_name AND group_id <> p_group_id) THEN
            RAISE EXCEPTION 'Group name "%" already exists', p_new_name;
        END IF;

        UPDATE groups 
        SET group_name = p_new_name,
            updated_at = CURRENT_TIMESTAMP
        WHERE group_id = p_group_id;

        RAISE NOTICE 'Group % renamed successfully', p_new_name;
    END IF;

    IF p_user_ids IS NOT NULL AND p_action IS NOT NULL THEN
        IF p_action = 'ADD' THEN
            INSERT INTO members(user_id, group_id, created_at)
            SELECT DISTINCT unnest(p_user_ids), p_group_id, CURRENT_TIMESTAMP
            ON CONFLICT (user_id, group_id) DO NOTHING;

            RAISE NOTICE 'Members added to group %', p_group_id;

        ELSIF p_action = 'REMOVE' THEN
            IF (SELECT COUNT(*) FROM members WHERE group_id = p_group_id) - array_length(p_user_ids, 1) < 2 THEN
                RAISE EXCEPTION 'Cannot remove members: group % must have at least 2 members', p_group_id;
            END IF;

            DELETE FROM members
            WHERE group_id = p_group_id
              AND user_id = ANY(p_user_ids);

            RAISE NOTICE 'Members removed from group %', p_group_id;

        ELSE
            RAISE EXCEPTION 'Invalid action: %. Use ADD or REMOVE.', p_action;
        END IF;
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE add_expense (
    p_group_id expenses.group_id%TYPE,
    p_amount expenses.amount%TYPE,
    p_paid_by users.user_id%TYPE,
    p_description expenses.description%TYPE DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO expenses(group_id, amount, paid_by, description, expense_date, created_at)
    VALUES (p_group_id, p_amount, p_paid_by, p_description, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

    RAISE NOTICE 'Expense added successfully';
END;
$$;

CREATE OR REPLACE PROCEDURE remove_expense(
    p_expense_id expenses.expense_id%TYPE
)
LANGUAGE plpgsql
AS $$
BEGIN
    IF NOT EXISTS ( 
        SELECT 1 
        FROM expenses 
        WHERE expense_id = p_expense_id) 
    THEN RAISE EXCEPTION 'Expense % does not exist', p_expense_id;
    END IF;

    DELETE FROM expenses
    WHERE expense_id = p_expense_id;

    RAISE NOTICE 'Expense removed successfully';
END;
$$;

CREATE OR REPLACE PROCEDURE edit_expense(
    p_expense_id expenses.expense_id%TYPE,
    p_new_amount expenses.amount%TYPE DEFAULT NULL,
    p_new_description expenses.description%TYPE DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_new_amount IS NOT NULL AND p_new_amount <= 0 THEN
        RAISE EXCEPTION 'Amount must be greater than zero. Provided: %', p_new_amount;
    END IF;

    UPDATE expenses
    SET amount = COALESCE(p_new_amount, amount),
        description = COALESCE(p_new_description, description),
        updated_at = CURRENT_TIMESTAMP
    WHERE expense_id = p_expense_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Expense % does not exist', p_expense_id;
    ELSE
        RAISE NOTICE 'Expense % updated successfully', p_expense_id;
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE update_balance_after_expense(
    p_group_id   groups.group_id%TYPE,
    p_expense_id expenses.expense_id%TYPE
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_paid_by   users.user_id%TYPE;
    v_amount    expenses.amount%TYPE;
    v_members   INT;
    v_share     NUMERIC;
    v_member_id users.user_id%TYPE;
BEGIN
    SELECT paid_by, amount
    INTO v_paid_by, v_amount
    FROM expenses
    WHERE expense_id = p_expense_id
      AND group_id = p_group_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Expense % not found in group %', p_expense_id, p_group_id;
    END IF;

    SELECT COUNT(*) INTO v_members
    FROM members
    WHERE group_id = p_group_id;

    IF v_members < 2 THEN
        RAISE EXCEPTION 'Group % must have at least 2 members', p_group_id;
    END IF;

    v_share := v_amount / v_members;

    FOR v_member_id IN
        SELECT user_id FROM members WHERE group_id = p_group_id
    LOOP
        IF v_member_id <> v_paid_by THEN
            INSERT INTO balance(group_id, lender, borrower, amount, created_at, updated_at)
            VALUES (p_group_id, v_paid_by, v_member_id, v_share, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
            ON CONFLICT (group_id, lender, borrower)
            DO UPDATE SET amount = balance.amount + EXCLUDED.amount,
                          updated_at = CURRENT_TIMESTAMP;
        END IF;
    END LOOP;

    RAISE NOTICE 'Balances updated for expense % in group %', p_expense_id, p_group_id;
END;
$$;

CREATE OR REPLACE PROCEDURE settle_balance(
    p_group_id groups.group_id%TYPE,
    p_lender   users.user_id%TYPE,
    p_borrower users.user_id%TYPE,
    p_amount   NUMERIC
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_current_balance NUMERIC;
BEGIN
    IF p_lender = p_borrower THEN
        RAISE EXCEPTION 'Lender and borrower cannot be the same user';
    END IF;

    IF p_amount <= 0 THEN
        RAISE EXCEPTION 'Settlement amount must be positive';
    END IF;

    SELECT amount INTO v_current_balance
    FROM balance
    WHERE group_id = p_group_id
      AND lender = p_lender
      AND borrower = p_borrower;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'No balance found between lender % and borrower % in group %',
            p_lender, p_borrower, p_group_id;
    END IF;

    UPDATE balance
    SET amount = amount - p_amount,
        updated_at = CURRENT_TIMESTAMP
    WHERE group_id = p_group_id
      AND lender = p_lender
      AND borrower = p_borrower;

    DELETE FROM balance
    WHERE group_id = p_group_id
      AND lender = p_lender
      AND borrower = p_borrower
      AND amount <= 0;

    RAISE NOTICE 'Settlement of % applied between lender % and borrower % in group %',
        p_amount, p_lender, p_borrower, p_group_id;
END;
$$;

CREATE OR REPLACE PROCEDURE add_card_info(
    p_user_id    users.user_id%TYPE,
    p_card_number card_info.card_number%TYPE,
    p_expiry_date card_info.expiry_date%TYPE,
    p_cvv         card_info.cvv%TYPE
)
LANGUAGE plpgsql
AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM card_info WHERE user_id = p_user_id
    ) THEN
        RAISE EXCEPTION 'User % already has a card on file', p_user_id;
    END IF;

    INSERT INTO card_info(user_id, card_number, expiry_date, cvv, created_at)
    VALUES (p_user_id, p_card_number, p_expiry_date, p_cvv, CURRENT_TIMESTAMP);

    RAISE NOTICE 'Card info added successfully for user %', p_user_id;
END;
$$;

CREATE OR REPLACE PROCEDURE update_card_info(
    p_user_id    users.user_id%TYPE,
    p_card_number card_info.card_number%TYPE DEFAULT NULL,
    p_expiry_date card_info.expiry_date%TYPE DEFAULT NULL,
    p_cvv         card_info.cvv%TYPE DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM card_info WHERE user_id = p_user_id
    ) THEN
        RAISE EXCEPTION 'No card info found for user %', p_user_id;
    END IF;

    UPDATE card_info
    SET card_number = COALESCE(p_card_number, card_number),
        expiry_date = COALESCE(p_expiry_date, expiry_date),
        cvv         = COALESCE(p_cvv, cvv)
    WHERE user_id = p_user_id;

    RAISE NOTICE 'Card info updated successfully for user %', p_user_id;
END;
$$;

CREATE OR REPLACE PROCEDURE add_transaction(
    p_paid_by   users.user_id%TYPE,
    p_paid_to   users.user_id%TYPE,
    p_amount    transactions.amount%TYPE,
    p_group_id  groups.group_id%TYPE
)
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_paid_by = p_paid_to THEN
        RAISE EXCEPTION 'A user cannot pay themselves';
    END IF;

    IF p_amount <= 0 THEN
        RAISE EXCEPTION 'Amount must be greater than zero';
    END IF;

    INSERT INTO transactions(paid_by, paid_to, amount, paid_at, group_id)
    VALUES (p_paid_by, p_paid_to, p_amount, CURRENT_TIMESTAMP, p_group_id);

    RAISE NOTICE 'Transaction recorded: % paid % to %', p_paid_by, p_amount, p_paid_to;

    IF EXISTS (
        SELECT 1 FROM balance
        WHERE group_id = p_group_id
          AND lender = p_paid_by
          AND borrower = p_paid_to
    ) THEN
        UPDATE balance
        SET amount = amount + p_amount,
            updated_at = CURRENT_TIMESTAMP
        WHERE group_id = p_group_id
          AND lender = p_paid_by
          AND borrower = p_paid_to;

    ELSE
        INSERT INTO balance(group_id, lender, borrower, amount, created_at, updated_at)
        VALUES (p_group_id, p_paid_by, p_paid_to, p_amount, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
    END IF;
END;
$$;

-- TRIGGERS
CREATE OR REPLACE FUNCTION check_member_count()
RETURNS TRIGGER 
LANGUAGE plpgsql AS $$
DECLARE
    v_member_count INT;
BEGIN
    SELECT COUNT(*) INTO v_member_count
    FROM members
    WHERE group_id = OLD.group_id;

    IF v_member_count < 2 THEN
        RAISE EXCEPTION 'Group % must have at least 2 members', OLD.group_id;
    END IF;

    RETURN OLD;
END;
$$;

CREATE OR REPLACE TRIGGER trg_check_member_count
AFTER DELETE ON members
FOR EACH ROW
EXECUTE FUNCTION check_member_count();

CREATE OR REPLACE FUNCTION trigger_timestamps()
RETURNS TRIGGER 
LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW.created_at := CURRENT_TIMESTAMP;
        RETURN NEW;
    END IF;

    IF TG_OP = 'UPDATE' THEN
        NEW.updated_at := CURRENT_TIMESTAMP;
        RETURN NEW;
    END IF;

    IF TG_OP = 'DELETE' THEN
        IF TG_TABLE_NAME IN ('users', 'groups', 'members', 'expenses') THEN
            UPDATE users SET deleted_at = CURRENT_TIMESTAMP WHERE user_id = OLD.user_id AND TG_TABLE_NAME = 'users';
            UPDATE groups SET deleted_at = CURRENT_TIMESTAMP WHERE group_id = OLD.group_id AND TG_TABLE_NAME = 'groups';
            UPDATE members SET deleted_at = CURRENT_TIMESTAMP WHERE user_id = OLD.user_id AND group_id = OLD.group_id AND TG_TABLE_NAME = 'members';
            UPDATE expenses SET deleted_at = CURRENT_TIMESTAMP WHERE expense_id = OLD.expense_id AND TG_TABLE_NAME = 'expenses';
            RETURN NULL;
        END IF;
        RETURN OLD;
    END IF;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_handle_timestamps_users
BEFORE INSERT OR UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION trigger_timestamps();

CREATE OR REPLACE TRIGGER trg_handle_timestamps_groups
BEFORE INSERT OR UPDATE ON groups
FOR EACH ROW
EXECUTE FUNCTION trigger_timestamps();

CREATE OR REPLACE TRIGGER trg_handle_timestamps_members
BEFORE INSERT OR UPDATE ON members
FOR EACH ROW
EXECUTE FUNCTION trigger_timestamps();

CREATE OR REPLACE TRIGGER trg_handle_timestamps_expenses
BEFORE INSERT OR UPDATE ON expenses
FOR EACH ROW
EXECUTE FUNCTION trigger_timestamps();

CREATE OR REPLACE TRIGGER trg_handle_timestamps_balance 
BEFORE INSERT OR UPDATE ON balance
FOR EACH ROW
EXECUTE FUNCTION trigger_timestamps();

-- FUNCTIONS
CREATE OR REPLACE FUNCTION get_user_balance(
    p_user_id   users.user_id%TYPE,
    p_group_id  groups.group_id%TYPE
)
RETURNS TABLE (
    user_id   users.user_id%TYPE,
    username  users.username%TYPE,
    amount_owed NUMERIC
)
LANGUAGE sql
AS $$
    SELECT 
        CASE 
            WHEN b.lender = p_user_id THEN b.borrower
            ELSE b.lender
        END as user_id,
        u.username,
        CASE 
            WHEN b.lender = p_user_id THEN b.amount
            ELSE -b.amount
        END as amount_owed
    FROM balance b
    JOIN users u ON (CASE WHEN b.lender = p_user_id THEN b.borrower ELSE b.lender END = u.user_id)
    WHERE b.group_id = p_group_id
      AND (b.lender = p_user_id OR b.borrower = p_user_id);
$$;

CREATE OR REPLACE FUNCTION get_group_balances(
    p_group_id groups.group_id%TYPE
)
RETURNS TABLE (
    lender    users.user_id%TYPE,
    borrower  users.user_id%TYPE,
    amount    NUMERIC
)
LANGUAGE sql
AS $$
    SELECT lender, borrower, amount
    FROM balance
    WHERE group_id = p_group_id;
$$;

CREATE OR REPLACE FUNCTION get_group_expenses(
    p_user_id   users.user_id%TYPE,
    p_group_id  groups.group_id%TYPE
)
RETURNS TABLE (
    expense_id   expenses.expense_id%TYPE,
    description  expenses.description%TYPE,
    amount       expenses.amount%TYPE,
    paid_by      users.user_id%TYPE,
    created_at   TIMESTAMP
)
LANGUAGE sql
AS $$
    SELECT e.expense_id, e.description, e.amount, e.paid_by, e.created_at
    FROM expenses e
    WHERE e.group_id = p_group_id
      AND (
          e.paid_by = p_user_id
          OR EXISTS (
              SELECT 1 FROM members m
              WHERE m.group_id = p_group_id AND m.user_id = p_user_id
          )
      );
$$;

CREATE OR REPLACE FUNCTION get_all_group_expenses(
    p_group_id groups.group_id%TYPE
)
RETURNS TABLE (
    expense_id   expenses.expense_id%TYPE,
    description  expenses.description%TYPE,
    amount       expenses.amount%TYPE,
    paid_by      users.user_id%TYPE,
    created_at   TIMESTAMP
)
LANGUAGE sql
AS $$
    SELECT e.expense_id, e.description, e.amount, e.paid_by, e.created_at
    FROM expenses e
    WHERE e.group_id = p_group_id
    ORDER BY e.created_at DESC;
$$;

CREATE OR REPLACE FUNCTION get_friends(
    p_user_id users.user_id%TYPE
)
RETURNS TABLE (
    friend_id   users.user_id%TYPE,
    friend_name users.username%TYPE,
    friend_email users.email%TYPE
)
LANGUAGE sql
AS $$
    SELECT u.user_id, u.username, u.email
    FROM user_friends uf
    JOIN users u ON uf.friend_id = u.user_id
    WHERE uf.user_id = p_user_id;
$$;

CREATE OR REPLACE FUNCTION get_group_members(
    p_group_id groups.group_id%TYPE
)
RETURNS TABLE (
    user_id    users.user_id%TYPE,
    username   users.username%TYPE,
    email      users.email%TYPE,
    created_at TIMESTAMP
)
LANGUAGE sql
AS $$
    SELECT u.user_id, u.username, u.email, m.created_at
    FROM members m
    JOIN users u ON m.user_id = u.user_id
    WHERE m.group_id = p_group_id
    ORDER BY u.username;
$$;

CREATE OR REPLACE FUNCTION get_transaction_history(
    p_user_id   users.user_id%TYPE,
    p_group_id  groups.group_id%TYPE
)
RETURNS TABLE (
    trans_id    transactions.trans_id%TYPE,
    paid_by     users.user_id%TYPE,
    paid_to     users.user_id%TYPE,
    amount      transactions.amount%TYPE,
    paid_at     TIMESTAMP
)
LANGUAGE sql
AS $$
    SELECT t.trans_id, t.paid_by, t.paid_to, t.amount, t.paid_at
    FROM transactions t
    WHERE t.group_id = p_group_id
      AND (t.paid_by = p_user_id OR t.paid_to = p_user_id)
    ORDER BY t.paid_at DESC;
$$;

-- Additional helper functions for backend
CREATE OR REPLACE FUNCTION get_user_groups(p_user_id INT)
RETURNS TABLE (
    group_id INT,
    group_name VARCHAR,
    description TEXT,
    created_at TIMESTAMP,
    created_by INT
)
LANGUAGE sql
AS $$
    SELECT g.group_id, g.group_name, g.description, g.created_at, g.created_by
    FROM groups g
    JOIN members m ON g.group_id = m.group_id
    WHERE m.user_id = p_user_id AND g.deleted_at IS NULL AND m.deleted_at IS NULL
    ORDER BY g.created_at DESC;
$$;

CREATE OR REPLACE FUNCTION get_latest_group_by_creator(p_group_name VARCHAR, p_created_by INT)
RETURNS TABLE (
    group_id INT
)
LANGUAGE sql
AS $$
    SELECT group_id 
    FROM groups 
    WHERE group_name = p_group_name AND created_by = p_created_by 
    ORDER BY created_at DESC 
    LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION get_user_by_email(p_email VARCHAR)
RETURNS TABLE (
    user_id INT,
    username VARCHAR,
    email VARCHAR,
    password TEXT
)
LANGUAGE sql
AS $$
    SELECT user_id, username, email, password
    FROM users
    WHERE email = p_email;
$$;

CREATE OR REPLACE FUNCTION get_user_by_username(p_username VARCHAR)
RETURNS TABLE (
    user_id INT,
    username VARCHAR,
    email VARCHAR,
    password TEXT
)
LANGUAGE sql
AS $$
    SELECT user_id, username, email, password
    FROM users
    WHERE username = p_username AND deleted_at IS NULL;
$$;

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
LANGUAGE sql
AS $$
    SELECT e.expense_id, e.group_id, g.group_name, e.description, e.amount,
           e.paid_by, u.username as payer_name, e.expense_date
    FROM expenses e
    JOIN groups g ON e.group_id = g.group_id
    JOIN users u ON e.paid_by = u.user_id
    JOIN members m ON e.group_id = m.group_id
    WHERE m.user_id = p_user_id AND e.deleted_at IS NULL AND g.deleted_at IS NULL AND m.deleted_at IS NULL
    ORDER BY e.expense_date DESC;
$$;

CREATE OR REPLACE FUNCTION get_latest_expense(p_group_id INT, p_paid_by INT)
RETURNS TABLE (
    expense_id INT
)
LANGUAGE sql
AS $$
    SELECT expense_id 
    FROM expenses 
    WHERE group_id = p_group_id AND paid_by = p_paid_by 
    ORDER BY created_at DESC 
    LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION get_overall_balance_summary(p_user_id INT)
RETURNS TABLE (
    total_you_owe NUMERIC,
    total_youre_owed NUMERIC,
    net_balance NUMERIC
)
LANGUAGE sql
AS $$
    SELECT 
        COALESCE(SUM(CASE WHEN borrower = p_user_id THEN amount ELSE 0 END), 0) as total_you_owe,
        COALESCE(SUM(CASE WHEN lender = p_user_id THEN amount ELSE 0 END), 0) as total_youre_owed,
        COALESCE(SUM(CASE WHEN lender = p_user_id THEN amount ELSE -amount END), 0) as net_balance
    FROM balance
    WHERE (lender = p_user_id OR borrower = p_user_id)
      AND amount > 0;
$$;
