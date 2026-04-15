# Hybrid Trader — Website

A professional trading education platform with a YouTube-style course system.

---

## File Structure

```
hybrid_trader/
├── index.html            ← Landing page
├── courses.html          ← Course grid (browse page)
├── player.html           ← Video player + playlist sidebar
├── server.js             ← Node.js/Express API server
├── .env.example          ← Copy to .env and fill in your DB details
│
├── css/
│   └── style.css         ← All styles (all 3 pages)
│
├── js/
│   ├── main.js           ← Shared: navbar, countdown, animations
│   ├── courses.js        ← Course grid logic + API fetch
│   └── player.js         ← Player + playlist logic + API fetch
│
├── videos/               ← Put your .mp4 files here
│   └── intro/
│       ├── 01.mp4
│       └── ...
│
├── images/               ← Course thumbnails (optional)
│   └── thumbs/
│
└── database/
    └── schema.sql        ← Run this in your SQL database first
```

---

## Setup

### 1. Run the SQL schema
Open your SQL client (VS Code extension, MySQL Workbench, etc.) and run:
```sql
-- Create the database first
CREATE DATABASE hybrid_trader;
USE hybrid_trader;

-- Then run the contents of database/schema.sql
```

### 2. Install Node.js dependencies
```bash
npm init -y
npm install express mysql2 cors dotenv
```

### 3. Configure your database
```bash
cp .env.example .env
# Edit .env with your actual DB host, user, password
```

### 4. Start the server
```bash
node server.js
```

### 5. Open the site
Visit: http://localhost:3000

---

## How the Courses System Works

1. **`courses.html`** calls `GET /api/courses` → gets all courses → renders the grid
2. Clicking a card goes to `player.html?course=ID`
3. **`player.html`** calls `GET /api/courses/ID` → gets the course + its lessons array
4. The player renders the first lesson and the full playlist in the sidebar
5. Clicking a playlist item or the Next/Prev buttons switches the video without a page reload

**Without a running backend**, both pages fall back to the demo data hardcoded in `courses.js` and `player.js` — so the site works even before the database is connected.

---

## Adding Courses to the Database

```sql
-- Add a course
INSERT INTO courses (title, description, category, icon, duration, lesson_count, sort_order)
VALUES ('My New Course', 'Description here', 'Intermediate', '📊', '2h 10m', 8, 7);

-- Add lessons for it (use the id returned above, e.g. 7)
INSERT INTO lessons (course_id, title, description, video_url, duration, lesson_number)
VALUES
(7, 'Lesson 1 Title', 'Description', 'videos/course7/01.mp4', '10:00', 1),
(7, 'Lesson 2 Title', 'Description', 'videos/course7/02.mp4', '12:30', 2);
```

---

## PostgreSQL instead of MySQL?

Replace `mysql2` with `pg` in server.js and adjust the query syntax slightly (PostgreSQL uses `$1, $2` placeholders instead of `?`). The schema.sql works for both with minor changes (`AUTO_INCREMENT` → `SERIAL`, `TINYINT(1)` → `BOOLEAN`).
