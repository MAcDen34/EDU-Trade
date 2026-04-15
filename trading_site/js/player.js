// ==========================================
// HYBRID TRADER — PLAYER.JS
// YouTube-style player with sidebar playlist.
//
// URL param:  player.html?course=ID&lesson=N
// API:        GET /api/courses/:id  → course + lessons array
// ==========================================

document.addEventListener('DOMContentLoaded', async function () {

    const params    = new URLSearchParams(window.location.search);
    const courseId  = parseInt(params.get('course') || '1', 10);
    const startLesson = parseInt(params.get('lesson') || '0', 10);

    // DOM refs
    const mainVideo       = document.getElementById('main-video');
    const videoSource     = document.getElementById('video-source');
    const playerTitle     = document.getElementById('player-title');
    const playerDesc      = document.getElementById('player-desc');
    const playerCategory  = document.getElementById('player-category');
    const playerEpisode   = document.getElementById('player-episode');
    const sidebarTitle    = document.getElementById('sidebar-course-title');
    const sidebarProgress = document.getElementById('sidebar-progress');
    const playlist        = document.getElementById('playlist');
    const prevBtn         = document.getElementById('prev-btn');
    const nextBtn         = document.getElementById('next-btn');

    let lessons      = [];
    let currentIndex = startLesson;

    // ── FALLBACK DATA ─────────────────────────────────────────
    // Shape that your SQL query should return for GET /api/courses/:id
    // Each course has a lessons array.
    const FALLBACK = {
        1: {
            title: 'Introduction to Trading',
            category: 'Beginner',
            lessons: [
                { id: 1, title: 'How Markets Work',            video_url: 'videos/intro/01-how-markets-work.mp4',   duration: '08:12', thumbnail: '', description: 'An overview of how financial markets function and the players involved.' },
                { id: 2, title: 'Types of Markets',            video_url: 'videos/intro/02-types-of-markets.mp4',   duration: '06:45', thumbnail: '', description: 'Forex, stocks, crypto, commodities — whats different and whats the same.' },
                { id: 3, title: 'Setting Up Your Charts',      video_url: 'videos/intro/03-chart-setup.mp4',         duration: '09:30', thumbnail: '', description: 'Install and configure TradingView for clean, distraction-free analysis.' },
                { id: 4, title: 'Reading a Candlestick',       video_url: 'videos/intro/04-candlesticks.mp4',        duration: '11:05', thumbnail: '', description: 'Open, high, low, close — and what each candle is actually telling you.' },
                { id: 5, title: 'Understanding Timeframes',    video_url: 'videos/intro/05-timeframes.mp4',          duration: '07:22', thumbnail: '', description: 'Why timeframe selection matters and how to use multiple timeframes.' },
                { id: 6, title: 'Your First Demo Trade',       video_url: 'videos/intro/06-first-demo-trade.mp4',   duration: '10:18', thumbnail: '', description: 'Place your first simulated trade step by step.' },
            ]
        },
        // Add more course IDs here matching your database
    };

    // ── FETCH COURSE ──────────────────────────────────────────
    async function fetchCourse(id) {
        try {
            const res = await fetch(`/api/courses/${id}`, {
                headers: { 'Accept': 'application/json' }
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.json();
        } catch (err) {
            console.info('Backend not available — using demo data.');
            return FALLBACK[id] || FALLBACK[1];
        }
    }

    // ── LOAD LESSON ───────────────────────────────────────────
    function loadLesson(index) {
        if (index < 0 || index >= lessons.length) return;
        currentIndex = index;

        const lesson = lessons[index];

        // Update video
        videoSource.src = lesson.video_url || '';
        mainVideo.load();
        mainVideo.play().catch(() => {});  // browsers may block autoplay

        // Update info panel
        playerTitle.textContent    = lesson.title;
        playerDesc.textContent     = lesson.description || '';
        playerEpisode.textContent  = `Lesson ${index + 1} of ${lessons.length}`;

        // Update nav buttons
        prevBtn.disabled = index === 0;
        nextBtn.disabled = index === lessons.length - 1;

        // Update playlist highlight
        document.querySelectorAll('.playlist-item').forEach((item, i) => {
            item.classList.toggle('active', i === index);
            if (i === index) {
                item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        });

        // Update progress
        sidebarProgress.textContent = `${index + 1} / ${lessons.length}`;

        // Update URL without reload
        const url = new URL(window.location.href);
        url.searchParams.set('course', courseId);
        url.searchParams.set('lesson', index);
        window.history.replaceState({}, '', url);
    }

    // ── BUILD PLAYLIST ────────────────────────────────────────
    function buildPlaylist(course) {
        sidebarTitle.textContent  = course.title;
        playerCategory.textContent = course.category || '—';
        playlist.innerHTML        = '';

        lessons = course.lessons || [];

        lessons.forEach((lesson, i) => {
            const item = document.createElement('div');
            item.className = 'playlist-item' + (i === currentIndex ? ' active' : '');
            item.setAttribute('role', 'button');
            item.setAttribute('tabindex', '0');

            const thumb = lesson.thumbnail
                ? `<img src="${lesson.thumbnail}" alt="">`
                : `<div class="playlist-thumb-placeholder">${lesson.icon || '▶'}</div>`;

            item.innerHTML = `
                <span class="playlist-item-num">${i + 1}</span>
                <div class="playlist-thumb">${thumb}</div>
                <div class="playlist-info">
                    <div class="playlist-title">${escHtml(lesson.title)}</div>
                    <div class="playlist-dur">${lesson.duration || '—'}</div>
                </div>
            `;

            item.addEventListener('click', () => loadLesson(i));
            item.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') loadLesson(i); });

            playlist.appendChild(item);
        });
    }

    // ── PREV / NEXT ───────────────────────────────────────────
    prevBtn?.addEventListener('click', () => loadLesson(currentIndex - 1));
    nextBtn?.addEventListener('click', () => loadLesson(currentIndex + 1));

    // Auto-advance to next lesson when video ends
    mainVideo?.addEventListener('ended', () => {
        if (currentIndex < lessons.length - 1) {
            setTimeout(() => loadLesson(currentIndex + 1), 1200);
        }
    });

    // ── INIT ──────────────────────────────────────────────────
    const course = await fetchCourse(courseId);
    buildPlaylist(course);
    loadLesson(currentIndex);

    // ── UTILITY ───────────────────────────────────────────────
    function escHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }
});