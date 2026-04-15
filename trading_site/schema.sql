-- ==========================================
-- HYBRID TRADER — DATABASE SCHEMA
-- Paste this into your SQL database to create
-- the tables the website expects.
-- ==========================================

-- Courses table
CREATE TABLE IF NOT EXISTS courses (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    title         VARCHAR(255)  NOT NULL,
    description   TEXT,
    category      VARCHAR(100),           -- 'Beginner', 'Intermediate', 'Advanced', 'Psychology'
    thumbnail     VARCHAR(500),           -- path or URL to cover image
    icon          VARCHAR(10),            -- emoji fallback e.g. '📈'
    duration      VARCHAR(20),            -- human-readable total e.g. '1h 24m'
    lesson_count  INT DEFAULT 0,
    sort_order    INT DEFAULT 0,
    is_published  TINYINT(1) DEFAULT 1,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Lessons table (each row = one video in a course)
CREATE TABLE IF NOT EXISTS lessons (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    course_id     INT NOT NULL,
    title         VARCHAR(255) NOT NULL,
    description   TEXT,
    video_url     VARCHAR(500),           -- path to .mp4 or stream URL
    thumbnail     VARCHAR(500),
    duration      VARCHAR(20),            -- e.g. '12:34'
    lesson_number INT NOT NULL,           -- order within the course
    is_published  TINYINT(1) DEFAULT 1,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- ── SAMPLE DATA ────────────────────────────────────────────────
INSERT INTO courses (title, description, category, icon, duration, lesson_count, sort_order) VALUES
('Introduction to Trading',      'Understand how financial markets work and set up your environment.', 'Beginner',     '📈', '1h 12m', 6,  1),
('Reading Price Action',         'Interpret candlesticks, trends, and reversals without indicators.', 'Beginner',     '🕯️', '1h 48m', 9,  2),
('Support & Resistance Mastery', 'Map institutional levels for precise entries and exits.',           'Intermediate', '🏗️', '2h 05m', 11, 3),
('Risk Management Framework',    'Position sizing and risk-reward ratios for consistent edges.',      'Intermediate', '🛡️', '1h 22m', 8,  4),
('Advanced Order Flow',          'Trade in the direction of institutional money.',                   'Advanced',     '⚡', '2h 41m', 14, 5),
('Trading Psychology',           'Build the mental framework that separates winners from losers.',   'Psychology',   '🧠', '1h 19m', 7,  6);

INSERT INTO lessons (course_id, title, description, video_url, duration, lesson_number) VALUES
(1, 'How Markets Work',         'An overview of financial markets and key players.',             'videos/intro/01.mp4', '08:12', 1),
(1, 'Types of Markets',         'Forex, stocks, crypto, commodities — similarities and differences.', 'videos/intro/02.mp4', '06:45', 2),
(1, 'Setting Up Your Charts',   'Configure TradingView for clean analysis.',                    'videos/intro/03.mp4', '09:30', 3),
(1, 'Reading a Candlestick',    'Open, high, low, close — what each candle tells you.',        'videos/intro/04.mp4', '11:05', 4),
(1, 'Understanding Timeframes', 'Why timeframe selection matters.',                             'videos/intro/05.mp4', '07:22', 5),
(1, 'Your First Demo Trade',    'Place your first simulated trade step by step.',               'videos/intro/06.mp4', '10:18', 6);
