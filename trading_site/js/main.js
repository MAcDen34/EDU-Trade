// ==========================================
// HYBRID TRADER — MAIN.JS
// Runs on every page
// ==========================================

document.addEventListener('DOMContentLoaded', function () {

    // ── 1. NAVBAR SCROLL BEHAVIOUR ─────────────────────────────
    (function initNavbar() {
        const navbar = document.getElementById('navbar');
        if (!navbar) return;

        let lastScroll = 0;

        window.addEventListener('scroll', () => {
            const current = window.scrollY;
            navbar.classList.toggle('scrolled', current > 40);
            navbar.classList.toggle('hide', current > lastScroll && current > 120);
            lastScroll = Math.max(current, 0);
        }, { passive: true });
    })();

    // ── 2. MOBILE MENU ─────────────────────────────────────────
    (function initMobileMenu() {
        const toggle = document.querySelector('.mobile-menu-toggle');
        const container = document.querySelector('.nav-container');
        if (!toggle || !container) return;

        toggle.addEventListener('click', () => {
            container.classList.toggle('open');
            const isOpen = container.classList.contains('open');
            toggle.setAttribute('aria-expanded', isOpen);
            // Animate hamburger → X
            const spans = toggle.querySelectorAll('span');
            if (isOpen) {
                spans[0].style.transform = 'translateY(7px) rotate(45deg)';
                spans[1].style.opacity  = '0';
                spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
            } else {
                spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
            }
        });

        // Close on nav link click
        document.querySelectorAll('.nav-links a').forEach(a => {
            a.addEventListener('click', () => {
                container.classList.remove('open');
                toggle.querySelectorAll('span').forEach(s => {
                    s.style.transform = ''; s.style.opacity = '';
                });
            });
        });
    })();

    // ── 3. SMOOTH SCROLL ───────────────────────────────────────
    (function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', function (e) {
                const id = this.getAttribute('href').slice(1);
                const target = document.getElementById(id);
                if (!target) return;
                e.preventDefault();
                const offset = (document.querySelector('.navbar')?.offsetHeight || 68) + 16;
                window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
            });
        });
    })();

    // ── 4. COUNTDOWN TIMER ─────────────────────────────────────
    (function initCountdown() {
        const el = document.getElementById('countdown-timer');
        if (!el) return;

        const deadline = new Date('March 28, 2026 23:59:59').getTime();

        function pad(n) { return String(n).padStart(2, '0'); }

        function tick() {
            const diff = deadline - Date.now();
            if (diff <= 0) {
                el.textContent = 'Offer Expired';
                el.style.color = '#ef4444';
                return;
            }
            const d = Math.floor(diff / 86400000);
            const h = Math.floor((diff % 86400000) / 3600000);
            const m = Math.floor((diff % 3600000) / 60000);
            const s = Math.floor((diff % 60000) / 1000);
            el.innerHTML =
                `<span class="time-unit">${pad(d)}d</span> : ` +
                `<span class="time-unit">${pad(h)}h</span> : ` +
                `<span class="time-unit">${pad(m)}m</span> : ` +
                `<span class="time-unit">${pad(s)}s</span>`;
        }
        tick();
        setInterval(tick, 1000);
    })();

    // ── 5. HERO COUNTER ANIMATION ──────────────────────────────
    (function initCounters() {
        const counters = document.querySelectorAll('.metric-num[data-target]');
        if (!counters.length) return;

        const run = (el) => {
            const target = parseInt(el.dataset.target, 10);
            const duration = 1800;
            const step = target / (duration / 16);
            let current = 0;
            const update = () => {
                current = Math.min(current + step, target);
                el.textContent = Math.floor(current).toLocaleString();
                if (current < target) requestAnimationFrame(update);
            };
            requestAnimationFrame(update);
        };

        const observer = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) { run(e.target); observer.unobserve(e.target); } });
        }, { threshold: 0.5 });

        counters.forEach(c => observer.observe(c));
    })();

    // ── 6. SCROLL REVEAL ───────────────────────────────────────
    (function initReveal() {
        const items = document.querySelectorAll('.reveal');
        if (!items.length) return;

        const observer = new IntersectionObserver(entries => {
            entries.forEach((e, i) => {
                if (e.isIntersecting) {
                    // Stagger cards in a grid
                    const delay = (Array.from(items).indexOf(e.target) % 4) * 80;
                    setTimeout(() => e.target.classList.add('visible'), delay);
                    observer.unobserve(e.target);
                }
            });
        }, { threshold: 0.12 });

        items.forEach(item => observer.observe(item));
    })();

    // ── 7. VIDEO PLAY OVERLAY ──────────────────────────────────
    (function initVideoOverlay() {
        const overlay = document.getElementById('video-overlay');
        const playBtn = document.getElementById('play-btn');
        const video   = document.querySelector('.video-wrapper video');
        if (!overlay || !video) return;

        const hide = () => overlay.classList.add('hidden');

        playBtn?.addEventListener('click', () => { video.play(); hide(); });
        video.addEventListener('play', hide);
        video.addEventListener('click', () => video.paused ? video.play() : video.pause());
    })();

    // ── 8. VIDEO LAZY LOAD ─────────────────────────────────────
    (function initVideoLazy() {
        const video = document.querySelector('video');
        if (!video) return;
        const src = video.querySelector('source[data-src]');
        if (!src) return;
        const obs = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) {
                src.src = src.dataset.src;
                video.load();
                obs.disconnect();
            }
        });
        obs.observe(video);
    })();

    // ── 9. COPYRIGHT YEAR ──────────────────────────────────────
    document.querySelectorAll('#footer-year').forEach(el => {
        el.textContent = new Date().getFullYear();
    });

    // ── 10. FORM VALIDATION ────────────────────────────────────
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            let valid = true;
            this.querySelectorAll('[required]').forEach(input => {
                const ok = input.value.trim() !== '';
                input.classList.toggle('error', !ok);
                if (!ok) valid = false;
            });
            if (valid) console.log('Form valid — wire up your backend here.');
        });
    });

});