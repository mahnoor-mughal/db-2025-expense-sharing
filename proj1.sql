--CREATE DATABASE we_pay;

CREATE TABLE users (
    user_id SERIAL PRIMARY KEY, --AUTOINCREMENT,
    username VARCHAR(30) UNIQUE,
    email TEXT UNIQUE,
    password TEXT UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, --would require trigger
    deleted_at TIMESTAMP
);

CREATE TABLE user_friends ( --bridge table for users. M:N rs (1 user can have many friends. 1 friend can have many friends)
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE, --delete cascade: if a user is deleted, all rows containing that user id will be automatically deleted to maintain consistency
    friend_id INT REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE groups (
    group_id SERIAL PRIMARY KEY,
    group_name VARCHAR(30),
    created_by VARCHAR(30), -- check that users exist in db first
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, --trigger
    deleted_AT TIMESTAMP,
    description TEXT
    --constraint --> group must have at least two members
);

CREATE TABLE members ( --bridge table
    user_id,
    group_id,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    PRIMARY KEY (user_id, group_id),
    CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(user_id),
    CONSTRAINT fk_group FOREIGN KEY (group_id) REFERENCES groups(group_id)
);

CREATE TABLE expenses (
    expense_id SERIAL PRIMARY KEY,
    group_id REFERENCES groups(group_id),
    paid_by REFERENCES users(user_id),
    description VARCHAR(255),
    amount INT NOT NULL CONSTRAINT gt_zero CHECK (amount > 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transactions (
    trans_id SERIAL PRIMARY KEY,
    paid_by TEXT, --user must exist
    paid_to TEXT, --user must exist
    paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    amount INT
);

CREATE TABLE balance (
    balance_id SERIAL PRIMARY KEY,
    group_id REFERENCES groups(group_id),
    lender VARCHAR(30),
    borrower VARCHAR(30),
    amount INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


--pl sql
CREATE OR REPLACE PROCEDURE add_user (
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
$$ 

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
        RAISE EXCEPTION 'user with email % not found', p_friend_email;
    END IF;

    --insert friendship (A,B)
    --if friend has already been added, cannot add again to avoid duplicate rows
    IF EXISTS (
        SELECT 1 FROM user_friends
        WHERE user_id = p_user_id AND friend_id = v_friend_id
    ) THEN 
        RAISE NOTICE 'Friend already added. Cannot be added again';
    ELSE 
        INSERT INTO user_friends(user_id, friend_id)
        VALUES (p_user_id, v_friend_id);
        RAISE NOTICE 'Friend added successfully'; 
    END IF;

    --insert reverse for consistency (B,A)
    INSERT INTO user_friends(user_id, friend_id)
    VALUES(v_friend_id, p_user_id)
    ON CONFLICT DO NOTHING;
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
    p_created_by users.username%TYPE,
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

    INSERT INTO members(group_id, username, joined_at)
    VALUES (new_group_id, p_created_by, CURRENT_TIMESTAMP);

    RAISE NOTICE 'Group % created with ID % by user %', p_group_name, new_group_id, p_created_by;
END;
$$;

CREATE OR REPLACE PROCEDURE remove_group (
    p_group_name groups.group_name%TYPE
)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM groups
    WHERE group_name = p_group_name;

    RAISE NOTICE 'Group % deleted successfully.', p_group_name;
END;
$$;

'
--edit group name, add or remove members
CREATE OR REPLACE PROCEDURE edit_group_details (
    p_group_id groups.group_id%TYPE,
    p_new_name groups.group_name%TYPE,
    p_user_id users.user_id%TYPE, --user to add or remove
    p_action TEXT DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_new_name IS NOT NULL THEN
        UPDATE groups 
        SET group_name = p_new_name
        WHERE group_id = p_group_id;
        RAISE NOTICE 'Group name updated to %', p_new_name;
    END IF;
    IF p_member_id IS NOT NULL AND p_action IS NOT NULL THEN
        IF p_action = 'ADD' THEN
            --add member
            CALL add_friend(--params)
        ELSE IF p_action = 'REMOVE' THEN
            CALL remove_friend(--params)
END;
$$;
'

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


-- constraint of members >= 2 in groups logic
-- we make a trigger function that checks member count 
-- then call that function after each insert/delete on members
CREATE OR REPLACE FUNCTION check_member_count() -- no parameters trigger functions get NEW OLD automatically
RETURNS TRIGGER $$ 
-- returns a trigger type which means thsi function is meant to be called automatically by a trigger
-- returns a NEW or OLD -> before/after insert or delete row
DECLARE
    v_member_count INT;
BEGIN
    SELECT COUNT(*) INTO v_member_count
    FROM MEMBERS
    WHERE group_id = NEW.group_id;  -- new.group_id is linked to the row that fired this trigger

    IF v_member_count < 2 THEN
        RAISE EXCEPTION "Group % must have atleast 2 members", NEW.group_id; -- % by new.group_id

    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql; 

CREATE TRIGGER trigger_check_member_count
AFTER INSERT OR DELETE ON MEMBERS
FOR EACH ROW
EXECUTE FUNCTION check_member_count();

 
