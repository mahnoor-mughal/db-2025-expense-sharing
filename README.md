# WePay - An Expense Sharing Application

**Database Systems Fall 2025 Project**

## Team Members
- **Aabeerah Iqbal** (29080)
- **Mahnoor Mughal** (29166)
- **Saad Inam** (29068)

## 1. Business Scenario
We selected an expense sharing application as our project domain. Applications in this domain facilitate bill splitting among users for various scenarios such as group trips, restaurant outings, shared household expenses, and event planning. This domain effectively demonstrates the CRUD (Create, Read, Update, Delete) operations.

## 2. Summary of Interview and Application Analysis
A 15-minute interview was conducted with Maham Junaid, our TA for this course, a frequent user of SplitWise which is the leading application in this domain. In addition to the interview, we performed an extensive analysis of SplitWise and other similar applications (Splid, TriCount) to identify gaps and improvement opportunities.

Our analysis revealed some limitations in existing systems:
1. **Feature Paywalls**: Many essential features are restricted to premium users. For example, SplitWise limits free users to a capped number of expenses, forcing upgrades for continued use.
2. **Lack of Integrated Payment System**: Current applications function solely as transaction logs without real-time payment capabilities. Users must complete payments externally (via cash or online banking) and then manually mark transactions as "settled" in the app, which adds unnecessary steps.
3. **Inaccuracies in Data**: When users forget to mark payments as settled, subsequent expenses with the same individuals add up therefore causing confusion about outstanding balances.

## 3. Business Rules

### Core Functional Requirements
- User registration and authentication
- Friend and group management
- Expense creation and tracking
- Automatic bill splitting calculations
- Real-time credit balance updates

### Business Rules
**User Management:**
- Each user must have a unique email or phone number
- Usernames must not exceed 30 characters
- Duplicate usernames are prohibited; the system prompts users to select an alternative
- Users cannot add the same friend multiple times to prevent duplicate relationships
- Each user may link only one credit card to their account

**Group Management:**
- Groups must contain a minimum of 2 members
- Group names must not exceed 30 characters

**Expense Management:**
- Every expense must be associated with a designated payer
- All user references (paid_by, paid_to, lender, borrower) must correspond to existing users in the database
- User credit balances cannot become negative.

**Data Integrity:**
- All user-to-user relationships are validated through foreign key constraints referencing user_id
- Character limits are enforced at the database level through VARCHAR constraints
- The `add_friend` stored procedure includes logic to prevent duplicate friend relationships

## 4. Entities, Attributes, and Relationships

### i. Entity Descriptions and Attributes
1. **USERS**: Represents individuals registered in the expense sharing application.
   - `user_id` (Primary Key, Serial): Unique identifier, auto-incremented
   - `username` (VARCHAR(30), Unique): Unique username
   - `email` (TEXT, Unique): User's email address
   - `password` (TEXT): Encrypted password
   - `created_at`, `updated_at`, `deleted_at` (TIMESTAMP)

2. **GROUPS**: Represents collections of users who share expenses together.
   - `group_id` (Primary Key, Serial): Unique identifier
   - `group_name` (VARCHAR(30)): Name of the group
   - `created_by` (Foreign Key → users.user_id): Reference to the creator
   - `created_at`, `updated_at`, `deleted_at` (TIMESTAMP)
   - `description` (TEXT): Optional description

3. **EXPENSES**: Records all expenses incurred within groups.
   - `expense_id` (Primary Key, Serial): Unique identifier
   - `group_id` (Foreign Key → groups.group_id): Reference to the group
   - `paid_by` (Foreign Key → users.user_id): Reference to the payer
   - `description` (VARCHAR(255)): Description of the expense
   - `amount` (INT, NOT NULL, CHECK > 0): Amount in smallest currency unit
   - `created_at`, `updated_at` (TIMESTAMP)

4. **CARD_INFO**: Stores payment card information for users.
   - `card_id` (Primary Key, Serial): Unique identifier
   - `user_id` (Foreign Key → users.user_id): Reference to the card owner
   - `card_number` (VARCHAR(16), NOT NULL): Card number
   - `expiry_date` (DATE, NOT NULL): Card expiration date
   - `cvv` (VARCHAR(4), NOT NULL): Card security code
   - `created_at` (TIMESTAMP)

5. **TRANSACTIONS**: Records actual money transfers between users.
   - `trans_id` (Primary Key, Serial): Unique identifier
   - `paid_by` (Foreign Key → users.user_id): Reference to the payer
   - `paid_to` (Foreign Key → users.user_id): Reference to the receiver
   - `paid_at` (TIMESTAMP)
   - `amount` (INT, NOT NULL, CHECK > 0): Amount transferred
   - `group_id` (Foreign Key → groups.group_id): Reference to the group

6. **BALANCE**: Maintains the current debt/credit relationships between users within groups.
   - `balance_id` (Primary Key, Serial): Unique identifier
   - `group_id` (Foreign Key → groups.group_id): Reference to the group
   - `lender` (Foreign Key → users.user_id): Reference to the user who is owed money
   - `borrower` (Foreign Key → users.user_id): Reference to the user who owes money
   - `amount` (INT): Amount owed from borrower to lender
   - `created_at`, `updated_at` (TIMESTAMP)

7. **USER_FRIENDS** (Bridge Entity): Implements many-to-many friendship relationship.
   - `user_id` (Primary Key, Foreign Key → users.user_id)
   - `friend_id` (Primary Key, Foreign Key → users.user_id)
   - Constraint: Self-friendship prevention (`user_id` ≠ `friend_id`)

8. **MEMBERS** (Bridge Entity): Implements many-to-many relationship between users and groups.
   - `user_id` (Primary Key, Foreign Key → users.user_id)
   - `group_id` (Primary Key, Foreign Key → groups.group_id)
   - `joined_at`, `deleted_at` (TIMESTAMP)

### ii. Relationships and Multiplicity Constraints
- **USERS ↔ USER_FRIENDS ↔ USERS** (Many-to-Many): "is friends with"
- **USERS → GROUPS** (One-to-Many): "creates"
- **USERS ↔ MEMBERS ↔ GROUPS** (Many-to-Many): "belongs to" / "has members"
- **GROUPS → EXPENSES** (One-to-Many): "contains"
- **USERS → EXPENSES** (One-to-Many): "pays for"
- **USERS → CARD_INFO** (One-to-Many): "owns"
- **USERS → TRANSACTIONS** (Two One-to-Many): "makes payment" and "receives payment"
- **GROUPS → TRANSACTIONS** (One-to-Many): "is associated with"
- **GROUPS → BALANCE** (One-to-Many): "maintains"
- **USERS → BALANCE** (Two One-to-Many): "lends to" and "borrows from"

## 5. Relational Schema & Normalization
All tables satisfy 1NF, 2NF, and 3NF as they contain only atomic values with no repeating groups, no partial dependencies on composite keys, and no transitive dependencies.

## Database Implementation Features
- **Triggers**: Managed timestamps (created_at, updated_at, deleted_at) using PostgreSQL's `TG_OP` variable. Member count validation to ensure groups have at least 2 members. Transaction logging validating payer and receiver.
- **Stored Procedures**: 16 comprehensive procedures for user management, friend connections, group lifecycle, expense tracking, balance calculations and settlements, and payment method storage.
- **Functions**: Extensive functions for retrieving user/group balances, expense history, friends list, group members, and transaction history.

## Tech Stack
- **Frontend**: React Native + Expo
- **Backend**: Node.js + Express
- **Database**: PostgreSQL

## Quick Start

### Prerequisites
- Node.js v16+
- PostgreSQL v12+
- npm or pnpm

### Package Manager
This project supports both **npm** and **pnpm**:
- **pnpm** (recommended): Faster, more efficient
- **npm**: Standard, works everywhere

**Choose one and use it consistently across frontend and backend.**

### Setup

1. **Clone repository**
   ```bash
   git clone <your-repo-url>
   cd db-2025-expense-sharing
   ```

2. **Setup Backend**
   ```bash
   cd backend
   pnpm install  # or: npm install
   cp .env.example .env
   # Edit .env with your database credentials
   pnpm dev  # or: npm run dev
   ```

3. **Setup Frontend**
   ```bash
   cd frontend
   pnpm install  # or: npm install
   pnpm start  # or: npx expo start
   ```

See individual README files for detailed instructions:
- [Backend README](./backend/README.md)
- [Frontend README](./frontend/README.md)

## Development
- **Backend**: `http://localhost:3000`
- **Frontend**: Expo Dev Server (scan QR code)

## Work Contribution
To ensure efficient progress and make use of each member’s strengths, the project tasks were divided clearly among the team.

1. **DB Design and Database Triggers – Mahnoor**
   - Creating wireframes for the application’s user interface
   - Designing the Entity–Relationship Diagram (ERD) to map out database relationships
   - Implementing database triggers for automatic updates (timestamps, consistency)
2. **Functions and Stored Procedures – Aabeerah**
   - Creating reusable SQL functions
   - Writing stored procedures to handle repeated workflows (expense computations, membership updates)
   - Ensuring logic optimization and security
3. **Database Definition Language (DDL) – Saad**
   - Writing `CREATE TABLE` statements
   - Defining all columns, keys, and constraints
   - Ensuring proper relationships and database structure
4. **Frontend Development – Aabeerah & Mahnoor**
   - Designing UI layouts based on the wireframes
   - Implementing user-facing components
   - Ensuring smooth flow and usability across the application
5. **Backend Development – Saad**
   - Implementing API endpoints
   - Handling server-side logic and integration
   - Executing database queries and connecting stored procedures
