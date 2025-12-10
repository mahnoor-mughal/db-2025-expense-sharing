CREATE DATABASE we_pay;

CREATE TABLE users (
    user_id SERIAL PRIMARY KEY, --AUTOINCREMENT,
    username VARCHAR(30) UNIQUE,
    email TEXT UNIQUE,
    password TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, --would require trigger
    deleted_at TIMESTAMP
);

CREATE TABLE user_friends ( --bridge table for users. M:N rs (1 user can have many friends. 1 friend can have many friends)
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE, --delete cascade: if a user is deleted, all rows containing that user id will be automatically deleted to maintain consistency
    friend_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, friend_id),
    CONSTRAINT chk_self_frndship CHECK (user_id <> friend_id)
);

CREATE TABLE groups (
    group_id SERIAL PRIMARY KEY,
    group_name VARCHAR(30),
    created_by INT REFERENCES users(user_id), -- check that users exist in db first (user id)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, --trigger
    deleted_AT TIMESTAMP,
    description TEXT
);

CREATE TABLE members ( --bridge table
    user_id INT REFERENCES users(user_id),
    group_id INT REFERENCES groups(group_id),
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    PRIMARY KEY (user_id, group_id)
);

CREATE TABLE expenses (
    expense_id SERIAL PRIMARY KEY,
    group_id INT REFERENCES groups(group_id),
    paid_by INT REFERENCES users(user_id),
    description VARCHAR(255),
    amount INT NOT NULL CHECK (amount > 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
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
    paid_by INT REFERENCES users(user_id), --user must exist
    paid_to INT REFERENCES users(user_id), --user must exist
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
    CONSTRAINT no_self_lend CHECK (lender <> borrower)
);


--------------------------------------------------------------------------------------------------------------
                                -- PROCEDURES --
--pl sql
CREATE OR REPLACE PROCEDURE add_user(
    p_username users.username%TYPE,
    p_email users.email%TYPE,
    p_password users.password%TYPE
)
LANGUAGE plpgsql
AS $$
BEGIN 
    IF EXISTS (SELECT 1 FROM users WHERE username = p_username) THEN --if username alrdy ecists give error
        RAISE EXCEPTION 'username "%" already exists. choose a different username.', p_username;
    ELSE
        INSERT INTO users(username, email, password)
        VALUES (p_username, p_email, p_password);
    END IF;
END;
$$; 

--set password for a new user
--first set email/username, then choose password
CREATE OR REPLACE PROCEDURE set_password( --trigger required to check password rules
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

-- for forgot password
CREATE OR REPLACE PROCEDURE update_password( --trigger for old password should match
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

--if email doesnt exist then throw error
--if friend was already added once before, cannot add again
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

    -- Insert both directions, rely on unique constraint to prevent duplicates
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

--delete friendship (A,B)
    DELETE FROM user_friends
    WHERE user_id = p_user_id AND friend_id = v_friend_id;

--delete friendship (B,A)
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

    INSERT INTO members(group_id, user_id, joined_at)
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
    p_user_ids   INT[] DEFAULT NULL,   -- array of user_ids to add/remove
    p_action     TEXT DEFAULT NULL     -- 'ADD' or 'REMOVE'
)
LANGUAGE plpgsql
AS $$
BEGIN
    -- Step 1: Update group name if provided
    IF p_new_name IS NOT NULL THEN
        -- prevent duplicate names
        IF EXISTS (SELECT 1 FROM groups WHERE group_name = p_new_name AND group_id <> p_group_id) THEN
            RAISE EXCEPTION 'Group name "%" already exists', p_new_name;
        END IF;

        UPDATE groups 
        SET group_name = p_new_name,
            updated_at = CURRENT_TIMESTAMP
        WHERE group_id = p_group_id;

        RAISE NOTICE 'Group % renamed successfully', p_new_name;
    END IF;

    -- Step 2: Add or remove members if requested
    IF p_user_ids IS NOT NULL AND p_action IS NOT NULL THEN
        IF p_action = 'ADD' THEN
            -- Add members (skip duplicates)
            INSERT INTO members(user_id, group_id, joined_at)
            SELECT DISTINCT unnest(p_user_ids), p_group_id, CURRENT_TIMESTAMP
            ON CONFLICT (user_id, group_id) DO NOTHING;

            RAISE NOTICE 'Members added to group %', p_group_id;

        ELSIF p_action = 'REMOVE' THEN
            -- Prevent group from dropping below 2 members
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


CREATE OR REPLACE PROCEDURE add_expense ( --what exactly does expense table do
    p_group_id expenses.group_id%TYPE,
    p_amount expenses.amount%TYPE,
    p_paid_by users.user_id%TYPE,
    p_description expenses.description%TYPE DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    --confirm that paid_by is a member of group_id
    --duplicate expenses ?? what 2 do
    INSERT INTO expenses(group_id, amount, paid_by, created_at)
    VALUES (p_group_id, p_amount, p_paid_by, CURRENT_TIMESTAMP);

    RAISE NOTICE 'Expense added successfully';
END;
$$;


CREATE OR REPLACE PROCEDURE remove_expense(
    p_expense_id expenses.expense_id%TYPE  -- parameter taken
)
LANGUAGE plpgsql
AS $$
BEGIN
    IF NOT EXISTS ( -- check if expense exists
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
    -- Step 1: Get expense details
    SELECT paid_by, amount
    INTO v_paid_by, v_amount
    FROM expenses
    WHERE expense_id = p_expense_id
      AND group_id = p_group_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Expense % not found in group %', p_expense_id, p_group_id;
    END IF;

    -- Step 2: Count members in the group
    SELECT COUNT(*) INTO v_members
    FROM members
    WHERE group_id = p_group_id;

    IF v_members < 2 THEN
        RAISE EXCEPTION 'Group % must have at least 2 members', p_group_id;
    END IF;

    -- Step 3: Calculate each member’s share
    v_share := v_amount / v_members;

    -- Step 4: For each member, update balance (skip payer)
    FOR v_member_id IN
        SELECT user_id FROM members WHERE group_id = p_group_id
    LOOP
        IF v_member_id <> v_paid_by THEN
            -- Update existing balance or insert new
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
    -- Step 1: Validate
    IF p_lender = p_borrower THEN
        RAISE EXCEPTION 'Lender and borrower cannot be the same user';
    END IF;

    IF p_amount <= 0 THEN
        RAISE EXCEPTION 'Settlement amount must be positive';
    END IF;

    -- Step 2: Get current balance
    SELECT amount INTO v_current_balance
    FROM balance
    WHERE group_id = p_group_id
      AND lender = p_lender
      AND borrower = p_borrower;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'No balance found between lender % and borrower % in group %',
            p_lender, p_borrower, p_group_id;
    END IF;

    -- Step 3: Adjust balance
    UPDATE balance
    SET amount = amount - p_amount,
        updated_at = CURRENT_TIMESTAMP
    WHERE group_id = p_group_id
      AND lender = p_lender
      AND borrower = p_borrower;

    -- Step 4: Remove record if fully settled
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
    -- Ensure card doesn’t already exist for this user
    IF EXISTS (
        SELECT 1 FROM card_info WHERE user_id = p_user_id
    ) THEN
        RAISE EXCEPTION 'User % already has a card on file', p_user_id;
    END IF;

    -- Insert new card record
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
    -- Ensure card exists for this user
    IF NOT EXISTS (
        SELECT 1 FROM card_info WHERE user_id = p_user_id
    ) THEN
        RAISE EXCEPTION 'No card info found for user %', p_user_id;
    END IF;

    -- Update only provided fields
    UPDATE card_info
    SET card_number = COALESCE(p_card_number, card_number),
        expiry_date = COALESCE(p_expiry_date, expiry_date),
        cvv         = COALESCE(p_cvv, cvv),
        updated_at  = CURRENT_TIMESTAMP
    WHERE user_id = p_user_id;

    RAISE NOTICE 'Card info updated successfully for user %', p_user_id;
END;
$$;

CREATE OR REPLACE PROCEDURE add_transaction( --add transaction AND update balance
    p_paid_by   users.user_id%TYPE,
    p_paid_to   users.user_id%TYPE,
    p_amount    transactions.amount%TYPE,
    p_group_id  groups.group_id%TYPE
)
LANGUAGE plpgsql
AS $$
BEGIN
    -- Step 1: Validate inputs
    IF p_paid_by = p_paid_to THEN
        RAISE EXCEPTION 'A user cannot pay themselves';
    END IF;

    IF p_amount <= 0 THEN
        RAISE EXCEPTION 'Amount must be greater than zero';
    END IF;

    -- Step 2: Insert transaction record
    INSERT INTO transactions(paid_by, paid_to, amount, paid_at)
    VALUES (p_paid_by, p_paid_to, p_amount, CURRENT_TIMESTAMP);

    RAISE NOTICE 'Transaction recorded: % paid % to %', p_paid_by, p_amount, p_paid_to;

    -- Step 3: Update balance table
    -- If a balance already exists between lender and borrower, update it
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
        -- Otherwise, insert a new balance record
        INSERT INTO balance(group_id, lender, borrower, amount, created_at, updated_at)
        VALUES (p_group_id, p_paid_by, p_paid_to, p_amount, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
    END IF;
END;
$$;

---------------------------------------------------------------------------------------------------------------
                                    -- TRIGGERS --

-- constraint of members >= 2 in groups logic
-- we make a trigger function that checks member count 
-- then call that function after each insert/delete on members
-- returns a trigger type which means thsi function is meant to be called automatically by a trigger
-- returns a NEW or OLD -> before/after insert or delete row
CREATE OR REPLACE FUNCTION check_member_count()
RETURNS TRIGGER 
LANGUAGE plpgsql AS $$
DECLARE
    v_member_count INT;
BEGIN
    SELECT COUNT(*) INTO v_member_count --only count members after deletion bcos insert automatically increases count so no need to check
    FROM members
    WHERE group_id = OLD.group_id;

    IF v_member_count < 2 THEN
        RAISE EXCEPTION 'Group % must have at least 2 members', OLD.group_id;
    END IF;

    RETURN OLD;
END;
$$;


CREATE OR REPLACE TRIGGER trg_check_member_count
AFTER DELETE ON MEMBERS
FOR EACH ROW
EXECUTE FUNCTION check_member_count();

-- the log trigger for updated_at, created_at and deleted_at
-- TG_OP basically tells trigger the cause of firing it, based onthat we make cases
CREATE OR REPLACE FUNCTION trigger_timestamps()
RETURNS TRIGGER 
LANGUAGE plpgsql AS $$
BEGIN
-- we will check existence of columns because some tables don't have all three
    IF TG_OP = 'INSERT' THEN
        IF NEW.created_at IS NOT NULL THEN
            NEW.created_at := CURRENT_TIMESTAMP;
        END IF;

        RETURN NEW;
    END IF;


    IF TG_OP = 'UPDATE' THEN
        IF NEW.updated_at IS NOT NULL THEN
            NEW.updated_at := CURRENT_TIMESTAMP;
        END IF;

        RETURN NEW;
    END IF;

    -- this delete logic needs to be looked at again
    -- DELETE (Soft Delete): we won't completely delete the row but we will update timestamp
    IF TG_OP = 'DELETE' THEN
        -- if deleted_at column exists, do soft delete
        IF OLD.deleted_at IS NOT NULL THEN
            NEW := OLD; -- we preserve the old data
            NEW.deleted_at := CURRENT_TIMESTAMP;
            RETURN NEW;   -- delete becomes update
        END IF;

        -- if table does not have deleted_at, allow real delete
        RETURN OLD;
    END IF;

    RETURN NEW;
END;
$$;

-- going to link that trigger to all the tables
CREATE OR REPLACE TRIGGER trg_handle_timestamps_users
BEFORE INSERT OR UPDATE OR DELETE ON users
FOR EACH ROW
EXECUTE FUNCTION trigger_timestamps();

CREATE OR REPLACE TRIGGER trg_handle_timestamps_groups
BEFORE INSERT OR UPDATE OR DELETE ON groups
FOR EACH ROW
EXECUTE FUNCTION trigger_timestamps();

CREATE OR REPLACE TRIGGER trg_handle_timestamps_members -- for this created_at won't work, we need joined_at
BEFORE INSERT OR UPDATE OR DELETE ON members
FOR EACH ROW
EXECUTE FUNCTION trigger_timestamps();

CREATE OR REPLACE TRIGGER trg_handle_timestamps_expenses
BEFORE INSERT OR UPDATE OR DELETE ON expenses
FOR EACH ROW
EXECUTE FUNCTION trigger_timestamps();

CREATE OR REPLACE TRIGGER trg_handle_timestamps_balance 
BEFORE INSERT OR UPDATE OR DELETE ON balance
FOR EACH ROW
EXECUTE FUNCTION trigger_timestamps();

-- paid_by and paid_at paid_to triggers for logging transactions
CREATE OR REPLACE FUNCTION transaction_log()
RETURNS TRIGGER
LANGUAGE plpgsql AS $$
DECLARE
    v_exists INT;   
BEGIN
    -- check if paid_by user exists
    -- count will be 1 if exists or more if dupes, 0 if doesnt, username = NEW.paid_by condition
    /* we can also do SELECT 1 EXISTS
        IF NOT EXISTS (
        SELECT 1 FROM users WHERE username = NEW.paid_by
        ) THEN
        RAISE EXCEPTION 'User % does not exist', NEW.paid_by;
        END IF;
    */
    SELECT COUNT(*) INTO v_exists
    FROM users
    WHERE username = NEW.paid_by;

    IF v_exists = 0 THEN
        RAISE EXCEPTION 'User % does not exist', NEW.paid_by;
    END IF;

    -- check if paid_to user exists
    SELECT COUNT(*) INTO v_exists
    FROM users
    WHERE username = NEW.paid_to;

    IF v_exists = 0 THEN
        RAISE EXCEPTION 'User % does not exist', NEW.paid_to;
    END IF;

    -- if both exist then we log
    NEW.paid_at := CURRENT_TIMESTAMP;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_handle_transactions
BEFORE INSERT OR UPDATE OR DELETE ON transactions
FOR EACH ROW
EXECUTE FUNCTION transaction_log();

------------------------------------------
--functions
------------------------------------------

CREATE OR REPLACE FUNCTION get_user_balance(
    p_user_id   users.user_id%TYPE,
    p_group_id  groups.group_id%TYPE
)
RETURNS TABLE (
    lender    users.user_id%TYPE,
    borrower  users.user_id%TYPE,
    amount    NUMERIC
)
LANGUAGE sql
AS $$
    -- This function returns all balances involving a specific user in a group.
    -- It shows both:
    --   1. What the user owes others (user is borrower).
    --   2. What others owe the user (user is lender).
    SELECT lender, borrower, amount
    FROM balance
    WHERE group_id = p_group_id
      AND (lender = p_user_id OR borrower = p_user_id);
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
    -- This function returns all balances for a given group.
    -- It lists every lender/borrower pair and the amount owed.
    SELECT lender, borrower, amount
    FROM balance
    WHERE group_id = p_group_id;
$$;

--the user's expenses in the group
CREATE OR REPLACE FUNCTION get_group_expenses( --my expenses in this group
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
    -- This function returns all expenses in a group that involve a specific user.
    -- It shows:
    --   1. Expenses the user paid (user is payer).
    --   2. Expenses the user participated in (user is a member of the group).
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

--overall history of the groups expenses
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
    -- This function returns ALL expenses recorded in a given group.
    -- Unlike get_group_expenses (which filters by a specific user),
    -- this one lists every expense regardless of who paid or participated.
    -- Useful for a "group history" view where all members can see
    -- the complete expense log.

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
    -- This function returns all friends of a given user.
    -- It looks up the user_friends table and joins with users
    -- to provide friend details (id, name, email).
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
    joined_at  TIMESTAMP
)
LANGUAGE sql
AS $$
    -- This function returns all members of a given group.
    -- It joins the members table with users to provide user details.
    -- Useful for displaying group composition in the app UI.
    SELECT u.user_id, u.username, u.email, m.joined_at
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
    -- This function returns all transactions in a group that involve a specific user.
    -- It includes:
    --   1. Payments the user made (user is paid_by).
    --   2. Payments the user received (user is paid_to).
    -- Useful for showing a user's payment history in a group.
    SELECT t.trans_id, t.paid_by, t.paid_to, t.amount, t.paid_at
    FROM transactions t
    WHERE t.group_id = p_group_id
      AND (t.paid_by = p_user_id OR t.paid_to = p_user_id)
    ORDER BY t.paid_at DESC;
$$;

-- Get all transactions for a user across all groups
CREATE OR REPLACE FUNCTION get_all_user_transactions(
    p_user_id users.user_id%TYPE
)
RETURNS TABLE (
    trans_id        transactions.trans_id%TYPE,
    paid_by         users.user_id%TYPE,
    paid_by_username users.username%TYPE,
    paid_to         users.user_id%TYPE,
    paid_to_username users.username%TYPE,
    amount          transactions.amount%TYPE,
    paid_at         TIMESTAMP,
    group_id        groups.group_id%TYPE,
    group_name      groups.group_name%TYPE
)
LANGUAGE sql
AS $$
    -- Returns all transactions where the user either paid or received money
    -- Includes usernames and group details for display
    SELECT 
        t.trans_id,
        t.paid_by,
        u1.username as paid_by_username,
        t.paid_to,
        u2.username as paid_to_username,
        t.amount,
        t.paid_at,
        t.group_id,
        g.group_name
    FROM transactions t
    JOIN users u1 ON t.paid_by = u1.user_id
    JOIN users u2 ON t.paid_to = u2.user_id
    LEFT JOIN groups g ON t.group_id = g.group_id
    WHERE t.paid_by = p_user_id OR t.paid_to = p_user_id
    ORDER BY t.paid_at DESC;
$$;

-- Get user's card information
CREATE OR REPLACE FUNCTION get_user_card_info(
    p_user_id users.user_id%TYPE
)
RETURNS TABLE (
    card_id      card_info.card_id%TYPE,
    card_number  card_info.card_number%TYPE,
    expiry_date  card_info.expiry_date%TYPE,
    cvv          card_info.cvv%TYPE,
    created_at   TIMESTAMP
)
LANGUAGE sql
AS $$
    -- Returns card information for a specific user
    -- Returns empty if no card exists
    SELECT card_id, card_number, expiry_date, cvv, created_at
    FROM card_info
    WHERE user_id = p_user_id;
$$;
