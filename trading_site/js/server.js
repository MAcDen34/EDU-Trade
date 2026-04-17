// ==========================================
// HYBRID TRADER — API SERVER (Node.js / Express)
//
// Setup:
//   npm init -y
//   npm install express mysql2 cors dotenv
//
// Create a .env file with your DB credentials.
// Then run:  node server.js
// ==========================================

require('dotenv').config();
const express = require('express');
const mysql   = require('mysql2/promise');
const cors    = require('cors');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── MIDDLEWARE ────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Serve your HTML/CSS/JS files from the project root
app.use(express.static(path.join(__dirname)));

// Serve videos from the videos folder
app.use('/videos', express.static(path.join(__dirname, 'videos')));

// ── DATABASE CONNECTION ───────────────────────────────────────
// Edit your .env file with these values:
//   DB_HOST=localhost
//   DB_USER=root
//   DB_PASSWORD=yourpassword
//   DB_NAME=hybrid_trader
//   DB_PORT=3306
let db;

async function connectDB() {
    db = await mysql.createPool({
        host:     process.env.DB_HOST     || 'localhost',
        user:     process.env.DB_USER     || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME     || 'hybrid_trader',
        port:     process.env.DB_PORT     || 3306,
        waitForConnections: true,
        connectionLimit:    10,
    });
    console.log('DB NAME:', process.env.DB_NAME);
}

// ── ROUTES ────────────────────────────────────────────────────

// GET /api/courses — return all published courses
app.get('/api/courses', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT
                id, title, description, category,
                thumbnail, icon, duration, lesson_count, sort_order
            FROM courses
            WHERE is_published = 1
            ORDER BY sort_order ASC, id ASC
        `);
        res.json(rows);
    } catch (err) {
        console.error('GET /api/courses error:', err);
        res.status(500).json({ error: 'Database error' });
    }
});

// GET /api/courses/:id — return one course with its lessons
app.get('/api/courses/:id', async (req, res) => {
    const courseId = parseInt(req.params.id, 10);
    if (isNaN(courseId)) return res.status(400).json({ error: 'Invalid course id' });

    try {
        // Fetch course
        const [[course]] = await db.query(`
            SELECT id, title, description, category, thumbnail, icon, duration, lesson_count
            FROM courses
            WHERE id = ? AND is_published = 1
        `, [courseId]);

        if (!course) return res.status(404).json({ error: 'Course not found' });

        // Fetch lessons for this course
        const [lessons] = await db.query(`
            SELECT id, title, description, video_url, thumbnail, duration, lesson_number
            FROM lessons
            WHERE course_id = ? AND is_published = 1
            ORDER BY lesson_number ASC
        `, [courseId]);

        res.json({ ...course, lessons });
    } catch (err) {
        console.error(`GET /api/courses/${courseId} error:`, err);
        res.status(500).json({ error: 'Database error' });
    }
});

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Catch-all — serve index.html for any non-API route
app.use((req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ── START ─────────────────────────────────────────────────────
connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(` Hybrid Trader server running at http://localhost:${PORT}`);
        });
    })
    .catch(err => {
        console.error(' Failed to connect to database:', err.message);
        process.exit(1);
    });
