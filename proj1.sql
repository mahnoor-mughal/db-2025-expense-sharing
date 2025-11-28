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
    user_id SERIAL,
    group_id SERIAL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    PRIMARY KEY (user_id, group_id),
    CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(user_id),
    CONSTRAINT fk_group FOREIGN KEY (group_id) REFERENCES groups(group_id)
);

CREATE TABLE expenses (
    expense_id SERIAL PRIMARY KEY,
    group_id SERIAL REFERENCES groups(group_id),
    description VARCHAR(255),
    amount INT,
    paid_by TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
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
    group_id SERIAL REFERENCES groups(group_id),
    lender VARCHAR(30),
    borrower VARCHAR(30),
    amount INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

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
    SET password = p_new_password
    WHERE user_id = p_user_id
    AND password = p_old_password;

    IF NOT FOUND THEN  
        RAISE EXCEPTION 'cannot update password: invalid user id or old password doesnt match';
    END IF;
END;
$$;





 
