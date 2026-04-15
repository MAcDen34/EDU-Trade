// ==========================================
// HYBRID TRADER — COURSES.JS
// Fetches courses from backend API and
// renders the YouTube-style grid.
//
// Expected API endpoint: GET /api/courses
// Returns JSON array — see FALLBACK_COURSES
// below for the exact shape.
// ==========================================

document.addEventListener('DOMContentLoaded', async function () {

    const grid      = document.getElementById('courses-grid');
    const loading   = document.getElementById('courses-loading');
    const noResults = document.getElementById('no-results');
    const tabs      = document.querySelectorAll('.filter-tab');
    const searchBox = document.getElementById('course-search');

    let allCourses  = [];
    let activeFilter = 'all';
    let searchQuery  = '';

    // ── FALLBACK / DEMO DATA ──────────────────────────────────
    // When your backend is ready, this is replaced by the API call.
    // Shape must match what your SQL query returns.
    const FALLBACK_COURSES = [
        {
            id: 1,
            title: 'Introduction to Trading',
            description: 'Understand how financial markets work, key terminology, and how to set up your trading environment.',
            category: 'Beginner',
            thumbnail: '',          // path to image e.g. 'images/thumbs/intro.jpg'
            video_url: 'videos/intro-to-trading.mp4',
            duration: '12:34',
            lesson_count: 6,
            icon: '📈'
        },
        {
            id: 2,
            title: 'Reading Price Action',
            description: 'Learn to interpret candlestick charts, identify trends, and spot reversals without indicators.',
            category: 'Beginner',
            thumbnail: '',
            video_url: 'videos/price-action.mp4',
            duration: '28:10',
            lesson_count: 9,
            icon: '🕯️'
        },
        {
            id: 3,
            title: 'Support & Resistance Mastery',
            description: 'Map key levels that institutions react to and use them to time entries and exits.',
            category: 'Intermediate',
            thumbnail: '',
            video_url: 'videos/support-resistance.mp4',
            duration: '34:55',
            lesson_count: 11,
            icon: '🏗️'
        },
        {
            id: 4,
            title: 'Risk Management Framework',
            description: 'Position sizing, risk-reward ratios, and the mathematical edge behind consistent profitability.',
            category: 'Intermediate',
            thumbnail: '',
            video_url: 'videos/risk-management.mp4',
            duration: '22:18',
            lesson_count: 8,
            icon: '🛡️'
        },
        {
            id: 5,
            title: 'Advanced Order Flow',
            description: 'Understand how large players move price and trade in the direction of institutional money.',
            category: 'Advanced',
            thumbnail: '',
            video_url: 'videos/order-flow.mp4',
            duration: '41:07',
            lesson_count: 14,
            icon: '⚡'
        },
        {
            id: 6,
            title: 'Trading Psychology & Discipline',
            description: 'Why most traders fail mentally — and the exact frameworks to build a winning mindset.',
            category: 'Psychology',
            thumbnail: '',
            video_url: 'videos/psychology.mp4',
            duration: '19:45',
            lesson_count: 7,
            icon: '🧠'
        },
        {
            id: 7,
            title: 'Building a Trading Plan',
            description: 'Structure your entire trading approach into a repeatable, testable system.',
            category: 'Intermediate',
            thumbnail: '',
            video_url: 'videos/trading-plan.mp4',
            duration: '26:30',
            lesson_count: 10,
            icon: '📋'
        },
        {
            id: 8,
            title: 'Live Trade Walkthroughs',
            description: 'Watch real trades being executed, managed, and reviewed with full commentary.',
            category: 'Advanced',
            thumbnail: '',
            video_url: 'videos/live-trades.mp4',
            duration: '55:12',
            lesson_count: 18,
            icon: '🎯'
        },
    ];

    // ── FETCH FROM API ────────────────────────────────────────
    // Replace '/api/courses' with your actual endpoint.
    // If the fetch fails (no backend yet), we use the fallback data.
    async function loadCourses() {
        try {
            const response = await fetch('/api/courses', {
                headers: { 'Accept': 'application/json' }
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            return Array.isArray(data) ? data : (data.courses || FALLBACK_COURSES);
        } catch (err) {
            console.info('Backend not available — using demo data.', err.message);
            return FALLBACK_COURSES;
        }
    }

    // ── RENDER ────────────────────────────────────────────────
    function renderCourses(courses) {
        // Remove loading state
        loading?.remove();

        // Clear existing cards
        grid.querySelectorAll('.course-card').forEach(c => c.remove());

        if (!courses.length) {
            noResults.classList.remove('hidden');
            return;
        }
        noResults.classList.add('hidden');

        courses.forEach((course, idx) => {
            const card = buildCard(course, idx);
            grid.appendChild(card);
        });
    }

    function buildCard(course, idx) {
        const a = document.createElement('a');
        a.className = 'course-card';
        // Pass course id via URL param so player.html knows what to load
        a.href = `player.html?course=${course.id}`;

        const thumb = course.thumbnail
            ? `<img src="${course.thumbnail}" alt="${escHtml(course.title)}" loading="lazy">`
            : `<div class="thumb-placeholder">${course.icon || '🎬'}</div>`;

        a.innerHTML = `
            <div class="course-thumb">
                ${thumb}
                <span class="thumb-play-icon">▶ ${course.lesson_count || '?'} lessons</span>
            </div>
            <div class="course-body">
                <span class="course-tag">${escHtml(course.category || '')}</span>
                <h3 class="course-card-title">${escHtml(course.title)}</h3>
                <div class="course-card-meta">
                    <span> ${course.duration || '—'}</span>
                    <span> ${course.lesson_count || '?'} lessons</span>
                </div>
            </div>
        `;

        // Stagger entry animation
        a.style.opacity = '0';
        a.style.transform = 'translateY(16px)';
        requestAnimationFrame(() => {
            setTimeout(() => {
                a.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                a.style.opacity    = '1';
                a.style.transform  = 'translateY(0)';
            }, idx * 60);
        });

        return a;
    }

    // ── FILTER + SEARCH ───────────────────────────────────────
    function applyFilters() {
        let result = allCourses;

        if (activeFilter !== 'all') {
            result = result.filter(c =>
                (c.category || '').toLowerCase() === activeFilter
            );
        }

        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter(c =>
                c.title.toLowerCase().includes(q) ||
                (c.description || '').toLowerCase().includes(q) ||
                (c.category || '').toLowerCase().includes(q)
            );
        }

        renderCourses(result);
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            activeFilter = tab.dataset.filter;
            applyFilters();
        });
    });

    let searchTimer;
    searchBox?.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
            searchQuery = searchBox.value.trim();
            applyFilters();
        }, 280);
    });

    // ── INIT ──────────────────────────────────────────────────
    allCourses = await loadCourses();
    renderCourses(allCourses);

    // ── UTILITY ───────────────────────────────────────────────
    function escHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }
});