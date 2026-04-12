// ==========================================
// HYBRID TRADER - MAIN JAVASCRIPT
// ==========================================
document.addEventListener('DOMContentLoaded', function() {

    // ==========================================
    // 1. COUNTDOWN TIMER
    // ==========================================
    function initCountdown() {  // ← CHANGED: was updateCountdown
        const deadline = new Date('March 28, 2026 23:59:59').getTime();
        const timerElement = document.getElementById('countdown-timer');

        if (!timerElement) return;

        function updateTimer() {
            const now = new Date().getTime();
            const distance = deadline - now;

            if (distance < 0) {
                timerElement.innerHTML = 'Offer Expired';
                timerElement.style.color = '#ef4444';  // ← FIXED: was #ef44444
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            const format = (num) => num.toString().padStart(2, '0');
            
            timerElement.innerHTML = `
                <span class="time-unit">${format(days)}d</span> :
                <span class="time-unit">${format(hours)}h</span> :
                <span class="time-unit">${format(minutes)}m</span> :
                <span class="time-unit">${format(seconds)}s</span>
            `;
        }

        // ← MOVED INSIDE: these were outside the function
        updateTimer();
        setInterval(updateTimer, 1000);
    }  // ← CLOSING BRACE for initCountdown

    // ==========================================
    // 2. SMOOTH SCROLLING
    // ==========================================
    function initSmoothScroll() {  // ← CHANGED: was smoothScroll
        const navlinks = document.querySelectorAll('.navbar a[href^="#"]');

        navlinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    const navHeight = document.querySelector('.navbar').offsetHeight;
                    const targetPosition = targetElement.offsetTop - navHeight - 20;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });

                    closeMobileMenu();  // ← This now works
                }
            });
        });
    }

    // ==========================================
    // 3. MOBILE MENU TOGGLE
    // ==========================================
    let hamburger;  // ← ADDED: declare in outer scope so closeMobileMenu can access it
    let navContainer;  // ← ADDED: same here

    function initMobileMenu() {
        navContainer = document.querySelector('.navbar .nav-container');

        hamburger = document.createElement('button');
        hamburger.className = 'mobile-menu-toggle';
        hamburger.innerHTML = '☰';
        hamburger.setAttribute('aria-label', 'Toggle navigation menu');

        const logo = navContainer.querySelector('h1');
        logo.after(hamburger);

        hamburger.addEventListener('click', function() {
            navContainer.classList.toggle('mobile-menu-open');
            this.innerHTML = navContainer.classList.contains('mobile-menu-open') ? '✖' : '☰';
        });
    }

    // ← MOVED OUTSIDE: now it can work from smoothScroll too
    function closeMobileMenu() {
        if (navContainer && navContainer.classList.contains('mobile-menu-open')) {
            navContainer.classList.remove('mobile-menu-open');
            if (hamburger) hamburger.innerHTML = '☰';
        }
    }

    // ==========================================
    // 4. SCROLL ANIMATIONS
    // ==========================================
    function initScrollAnimations() {
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                    if (entry.target.classList.contains('stats')) {
                        animateStats();
                    }
                }
            });
        }, observerOptions);

        const sections = document.querySelectorAll('section, #countdown');
        sections.forEach(section => {
            section.classList.add('animate-on-scroll');
            observer.observe(section);
        });
    }

    // ==========================================
    // 5. STATS COUNTER ANIMATION
    // ==========================================
    let statsAnimated = false;
    
    function animateStats() {
        if (statsAnimated) return;
        statsAnimated = true;
        
        const statItems = document.querySelectorAll('.stat-item h3');
        
        statItems.forEach(stat => {
            const target = parseInt(stat.textContent.replace(/\D/g, ''));
            const suffix = stat.textContent.replace(/[0-9]/g, '');
            const duration = 2000;
            const start = 0;
            const increment = target / (duration / 16);
            
            let current = start;
            const updateCounter = () => {
                current += increment;
                if (current < target) {
                    stat.textContent = Math.floor(current) + suffix;
                    requestAnimationFrame(updateCounter);
                } else {
                    stat.textContent = target + suffix;
                }
            };
            
            updateCounter();
        });
    }

    // ==========================================
    // 6. NAVBAR SCROLL EFFECT
    // ==========================================
    function initNavbarScroll() {
        const navbar = document.querySelector('.navbar');
        let lastScroll = 0;
        
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            
            if (currentScroll > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
            
            if (currentScroll > lastScroll && currentScroll > 100) {
                navbar.style.transform = 'translateY(-100%)';
            } else {
                navbar.style.transform = 'translateY(0)';
            }
            
            lastScroll = currentScroll;
        });
    }

    // ==========================================
    // 7. VIDEO LAZY LOADING & CONTROLS
    // ==========================================
    function initVideo() {
        const video = document.querySelector('video');
        if (!video) return;
        
        const videoObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const source = video.querySelector('source');
                    if (source && source.dataset.src) {
                        source.src = source.dataset.src;
                        video.load();
                    }
                    videoObserver.unobserve(video);
                }
            });
        });
        
        // ← MOVED INSIDE: these were outside the function
        videoObserver.observe(video);
        
        video.addEventListener('click', function() {
            if (this.paused) {
                this.play();
            } else {
                this.pause();
            }
        });
    }  // ← CLOSING BRACE for initVideo

    // ==========================================
    // 8. FORM VALIDATION
    // ==========================================
    function initFormValidation() {
        const forms = document.querySelectorAll('form');
        
        forms.forEach(form => {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const inputs = form.querySelectorAll('input, textarea');
                let isValid = true;
                
                inputs.forEach(input => {
                    if (input.hasAttribute('required') && !input.value.trim()) {
                        isValid = false;
                        input.classList.add('error');
                    } else {
                        input.classList.remove('error');
                    }
                });

                if (isValid) {
                    console.log('Form submitted successfully!');
                }
            });
        }); 
    }

    // ==========================================
    // 9. PERFORMANCE: DEBOUNCE/THROTTLE HELPERS
    // ==========================================
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // ==========================================
    // 10. DYNAMIC COPYRIGHT YEAR
    // ==========================================
    function initCopyright() {
        const year = new Date().getFullYear();
    }
    
    // ==========================================
    // INITIALIZE ALL MODULES
    // ==========================================
    initCountdown();
    initSmoothScroll();
    initMobileMenu();
    initScrollAnimations();
    initNavbarScroll();
    initVideo();
    initFormValidation();
    initCopyright();
    
    console.log('Hybrid Trader initialized successfully');
});
