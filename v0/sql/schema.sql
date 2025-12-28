-- ==========================
-- USERS & TEAMS
-- ==========================

CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(255),
    full_name VARCHAR(255),
    bio TEXT,
    email VARCHAR(255),
    phone VARCHAR(50),
    role VARCHAR(50) NOT NULL DEFAULT 'member'
);

-- ==========================
-- PROJECTS & STRUCTURE
-- ==========================

CREATE TABLE IF NOT EXISTS projects (
    id INT PRIMARY KEY AUTO_INCREMENT,
    owner_id INT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    theme VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    private BOOLEAN DEFAULT true,
    FOREIGN KEY(owner_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS project_teams (
     id INT PRIMARY KEY AUTO_INCREMENT,
     project_id INT,
     team_name VARCHAR(255),
     FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS team_members (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    team_id INT,
    confirmed BOOLEAN NOT NULL DEFAULT false,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY(team_id) REFERENCES project_teams(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    member_id INT,
    title VARCHAR(255),
    tag VARCHAR(255),
    FOREIGN KEY(member_id) REFERENCES team_members(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS responsibilities (
    id INT PRIMARY KEY AUTO_INCREMENT,
    member_id INT,
    lang VARCHAR(5),
    description TEXT,
    FOREIGN KEY(member_id) REFERENCES team_members(id) ON DELETE CASCADE
);


-- ==========================
-- DOCUMENTS & PROPOSALS
-- ==========================

CREATE TABLE IF NOT EXISTS sections (
    id INT PRIMARY KEY AUTO_INCREMENT,
    project_id INT,
    title VARCHAR(255),
    icon VARCHAR(100),
    language VARCHAR(100),
    order_index INT,
    html_content TEXT,
    page VARCHAR(255),
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sections_files (
    id INT PRIMARY KEY AUTO_INCREMENT,
    section_id INT,
    title VARCHAR(255),
    description TEXT,
    file_url TEXT,
    FOREIGN KEY(section_id) REFERENCES sections(id) ON DELETE CASCADE
);

-- ==========================
-- PHASES, TASKS & FEATURES
-- ==========================

CREATE TABLE IF NOT EXISTS phases (
    id INT PRIMARY KEY AUTO_INCREMENT,
    project_id INT,
    title_fa TEXT,
    title_en TEXT,
    goal_fa TEXT,
    goal_en TEXT,
    duration INT,
    start_date DATE,
    end_date DATE,
    is_active_phase BOOLEAN,
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS features (
    id INT PRIMARY KEY AUTO_INCREMENT,
    phase_id INT,
    description_fa TEXT,
    description_en TEXT,
    is_done BOOLEAN,
    FOREIGN KEY(phase_id) REFERENCES phases(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS scenarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    phase_id INT,
    description_fa TEXT,
    description_en TEXT,
    is_done BOOLEAN,
    FOREIGN KEY(phase_id) REFERENCES phases(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS weeks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    phase_id INT,
    week_num INT,
    description_fa TEXT,
    description_en TEXT,
    start_date DATE,
    is_passed BOOLEAN,
    FOREIGN KEY(phase_id) REFERENCES phases(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tasks (
    id VARCHAR(255) PRIMARY KEY,
    title TEXT,
    description TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'todo',
    team VARCHAR(50),
    phase_id INT,
    assignee_id INT,
    creator_id INT,
    FOREIGN KEY(phase_id) REFERENCES phases(id),
    FOREIGN KEY(assignee_id) REFERENCES team_members(id) ON DELETE SET NULL,
    FOREIGN KEY(creator_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ==========================
-- EVENTS & ROUTINES
-- ==========================

CREATE TABLE IF NOT EXISTS spaces (
    id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(255),
    description TEXT,
    project_id INT,
    link_or_address TEXT
);

CREATE TABLE IF NOT EXISTS routines (
    id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(255),
    description TEXT,
    repeat_pattern JSON, -- JSON format for flexible recurrence settings
    creator_id INT,
    space_id VARCHAR(255),
    project_id INT,
    FOREIGN KEY(creator_id) REFERENCES users(id),
    FOREIGN KEY(space_id) REFERENCES spaces(id) ON DELETE SET NULL,
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE

);

CREATE TABLE IF NOT EXISTS routine_participants (
    id INT PRIMARY KEY AUTO_INCREMENT,
    routine_id VARCHAR(255),
    member_id INT,
    accepted BOOLEAN,
    FOREIGN KEY(routine_id) REFERENCES routines(id) ON DELETE CASCADE,
    FOREIGN KEY(member_id) REFERENCES team_members(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS events (
    id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(255),
    description TEXT,
    space_id VARCHAR(255),
    routine_id VARCHAR(255),
    scheduled_at DATETIME,
    creator_id INT,
    project_id INT,
    FOREIGN KEY(routine_id) REFERENCES routines(id) ON DELETE SET NULL,
    FOREIGN KEY(creator_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY(space_id) REFERENCES spaces(id) ON DELETE SET NULL,
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS event_participants (
    id INT PRIMARY KEY AUTO_INCREMENT,
    event_id VARCHAR(255),
    member_id INT,
    accepted BOOLEAN,
    attended BOOLEAN,
    FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY(member_id) REFERENCES team_members(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS event_files (
    id INT PRIMARY KEY AUTO_INCREMENT,
    event_id VARCHAR(255),
    member_id INT,
    file_url TEXT,
    description TEXT,
    FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY(member_id) REFERENCES team_members(id) ON DELETE SET NULL
);

-- ==========================
-- COMMUNICATION
-- ==========================

CREATE TABLE IF NOT EXISTS messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    sender_id INT,
    recipient_id INT, -- null for public/broadcast
    is_broadcast BOOLEAN DEFAULT false,
    content TEXT,
    project_id INT,
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(sender_id) REFERENCES users(id),
    FOREIGN KEY(recipient_id) REFERENCES users(id),
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS message_views (
    id INT PRIMARY KEY AUTO_INCREMENT,
    message_id INT,
    user_id INT,
    FOREIGN KEY(message_id) REFERENCES messages(id),
    FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS message_files (
    id INT PRIMARY KEY AUTO_INCREMENT,
    message_id INT,
    file_url TEXT,
    description TEXT,
    FOREIGN KEY(message_id) REFERENCES messages(id) ON DELETE CASCADE
);

-- ==========================
-- SYSTEM CONTENTS & SETTINGS
-- ==========================

CREATE TABLE IF NOT EXISTS app_content (
    id INT PRIMARY KEY AUTO_INCREMENT,
    content_key VARCHAR(255) NOT NULL,
    lang VARCHAR(5) NOT NULL,
    value TEXT,
    project_id INT,
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
    UNIQUE KEY unique_key_lang (content_key, lang, project_id)
);

CREATE TABLE IF NOT EXISTS settings (
    `key` VARCHAR(255) PRIMARY KEY,
    value TEXT,
    project_id INT,
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- ==========================
-- REQUESTS
-- ==========================

CREATE TABLE IF NOT EXISTS join_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    contact VARCHAR(255),
    skills TEXT,
    message TEXT,
    project_id INT,
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS project_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    contact VARCHAR(255),
    vision TEXT,
    title TEXT
);
