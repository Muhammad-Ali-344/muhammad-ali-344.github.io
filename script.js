/* ==========================================================================
   MUHAMMAD ALI PORTFOLIO - AAA DARK GAME STUDIO & 3D GENERALIST SCRIPT
   21st.dev Spotlight Physics, 3D Tilt, WebAudio SFX, Modal Engine & Filters
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initBgCanvas();
    initWebAudio();
    initHeroTyping();
    initHeroPortraitParallax();
    initSpotlightAndTilt();
    initScrollEngine();
    initPortfolioFilters();
    initProjectModals();
    initProfileModal();
    initContactForm();
    initCustomCursor();
    initScrollReveal();
    initOffscreenAnimationPauser();
    initMagneticButtons();
});

// Shared performance hooks
let refreshScrollMetrics = () => {};
let setCanvasPausedByOverlay = () => {};

/* ==========================================================================
   1. AMBIENT CYBER PARTICLE CANVAS (Native 120/144Hz dt-Normalized, Half-Res)
   ========================================================================== */
function initBgCanvas() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        canvas.style.display = 'none';
        return;
    }

    const ctx = canvas.getContext('2d', { alpha: true });
    const SCALE = 0.65; // Cuts full-screen canvas GPU upload by 58% while staying crisp
    let width = canvas.width = Math.max(1, Math.round(window.innerWidth * SCALE));
    let height = canvas.height = Math.max(1, Math.round(window.innerHeight * SCALE));

    let isLightTheme = document.documentElement.getAttribute('data-theme') === 'light';
    const themeObserver = new MutationObserver(() => {
        isLightTheme = document.documentElement.getAttribute('data-theme') === 'light';
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            width = canvas.width = Math.max(1, Math.round(window.innerWidth * SCALE));
            height = canvas.height = Math.max(1, Math.round(window.innerHeight * SCALE));
        }, 150);
    }, { passive: true });

    const particleCount = Math.min(Math.floor(window.innerWidth / 52), 26);
    const particles = [];
    const mouseRadius = 150 * SCALE;
    const mouse = { x: null, y: null, radiusSq: mouseRadius * mouseRadius, radius: mouseRadius };

    window.addEventListener('pointermove', (e) => {
        mouse.x = e.clientX * SCALE;
        mouse.y = e.clientY * SCALE;
    }, { passive: true });

    class CyberParticle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.radius = (Math.random() * 1.6 + 0.9) * SCALE;
            // Pixels per second (frame-rate independent for 60/120/144/240Hz)
            this.vx = (Math.random() - 0.5) * 18 * SCALE;
            this.vy = -(Math.random() * 16 + 5) * SCALE;
            this.isCyan = Math.random() > 0.3;
        }

        update(dt) {
            this.x += this.vx * dt;
            this.y += this.vy * dt;

            if (this.y < -8) this.y = height + 8;
            if (this.x < -8) this.x = width + 8;
            if (this.x > width + 8) this.x = -8;

            if (mouse.x !== null) {
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const distSq = dx * dx + dy * dy;
                if (distSq > 0.01 && distSq < mouse.radiusSq) {
                    const dist = Math.sqrt(distSq);
                    const force = ((mouse.radius - dist) / mouse.radius) * (75 * SCALE * dt) / dist;
                    this.x -= dx * force;
                    this.y -= dy * force;
                }
            }
        }
    }

    for (let i = 0; i < particleCount; i++) {
        particles.push(new CyberParticle());
    }

    const CONNECT_DIST = 115 * SCALE;
    const CONNECT_DIST_SQ = CONNECT_DIST * CONNECT_DIST;
    let lastTime = 0;
    let rafId = null;
    let isTabVisible = !document.hidden;
    let isPausedByOverlay = false;

    function startLoop() {
        if (rafId === null && isTabVisible && !isPausedByOverlay) {
            lastTime = 0;
            rafId = requestAnimationFrame(animate);
        }
    }

    function stopLoop() {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    setCanvasPausedByOverlay = (paused) => {
        isPausedByOverlay = paused;
        if (paused) stopLoop();
        else startLoop();
    };

    document.addEventListener('visibilitychange', () => {
        isTabVisible = !document.hidden;
        if (isTabVisible) startLoop();
        else stopLoop();
    });

    function animate(now) {
        if (!isTabVisible || isPausedByOverlay) {
            rafId = null;
            return;
        }
        rafId = requestAnimationFrame(animate);

        const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
        lastTime = now;

        ctx.clearRect(0, 0, width, height);

        const cyanRgb = isLightTheme ? '0, 119, 182' : '0, 240, 255';
        const amberRgb = isLightTheme ? '217, 119, 6' : '255, 183, 3';
        const lineBaseAlpha = isLightTheme ? 0.1 : 0.07;

        ctx.lineWidth = 0.6;
        ctx.strokeStyle = `rgba(${cyanRgb}, ${lineBaseAlpha})`;
        ctx.beginPath();

        for (let i = 0; i < particleCount; i++) {
            const p = particles[i];
            p.update(dt);

            for (let j = i + 1; j < particleCount; j++) {
                const q = particles[j];
                const dx = p.x - q.x;
                const dy = p.y - q.y;
                if (dx * dx + dy * dy < CONNECT_DIST_SQ) {
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(q.x, q.y);
                }
            }
        }
        ctx.stroke();

        ctx.fillStyle = `rgba(${cyanRgb}, ${isLightTheme ? 0.36 : 0.3})`;
        ctx.beginPath();
        for (let i = 0; i < particleCount; i++) {
            const p = particles[i];
            if (!p.isCyan) continue;
            ctx.moveTo(p.x + p.radius, p.y);
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        }
        ctx.fill();

        ctx.fillStyle = `rgba(${amberRgb}, ${isLightTheme ? 0.36 : 0.3})`;
        ctx.beginPath();
        for (let i = 0; i < particleCount; i++) {
            const p = particles[i];
            if (p.isCyan) continue;
            ctx.moveTo(p.x + p.radius, p.y);
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        }
        ctx.fill();
    }

    startLoop();
}

/* ==========================================================================
   1A. THEME TOGGLE SYSTEM (Dark / Light Theme Engine)
   ========================================================================== */
function initThemeToggle() {
    const toggleBtn = document.getElementById('theme-toggle');
    const curtain = document.getElementById('theme-curtain');
    if (!toggleBtn) return;

    const labelSpan = toggleBtn.querySelector('.theme-toggle-label');
    let isTransitioning = false;

    // Sync UI with current attribute (which was set in head to prevent FOUC)
    const initialTheme = document.documentElement.getAttribute('data-theme') || localStorage.getItem('portfolio-theme') || 'dark';
    applyThemeUI(initialTheme, false);

    function applyThemeUI(theme, animateTransition = false) {
        if (animateTransition) {
            document.documentElement.classList.add('theme-transitioning');
        }

        if (theme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
            if (labelSpan) labelSpan.textContent = 'LIGHT';
            toggleBtn.setAttribute('title', 'Switch to Dark Theme (🌙)');
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            if (labelSpan) labelSpan.textContent = 'DARK';
            toggleBtn.setAttribute('title', 'Switch to Light Theme (☀️)');
        }

        if (animateTransition) {
            setTimeout(() => {
                document.documentElement.classList.remove('theme-transitioning');
            }, 400);
        }
    }

    function triggerCinematicThemeSwitch(nextTheme) {
        if (isTransitioning) return; // Prevent double-clicks during sequence
        isTransitioning = true;

        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // Fallback for reduced motion or missing curtain DOM
        if (prefersReducedMotion || !curtain) {
            applyThemeUI(nextTheme, true);
            try { localStorage.setItem('portfolio-theme', nextTheme); } catch (e) {}
            if (soundEnabled && typeof playTone === 'function') {
                playTone(nextTheme === 'light' ? 680 : 440, 'sine', 0.12, 0.05);
            }
            isTransitioning = false;
            return;
        }

        // Initialize Curtain with direction classes
        setCanvasPausedByOverlay(true);
        curtain.className = 'theme-transition-curtain is-active';
        curtain.classList.add(currentTheme === 'light' ? 'from-light' : 'from-dark');
        curtain.classList.add(nextTheme === 'light' ? 'to-light' : 'to-dark');

        // Audio: Phase 1 Entrance Gate Sound
        if (soundEnabled && typeof playTone === 'function') {
            playTone(nextTheme === 'light' ? 280 : 360, 'sine', 0.22, 0.08);
        }

        // PHASE 1: Two Panels Enter from Left & Right (580ms)
        // Force DOM reflow to ensure clean start coordinates
        void curtain.offsetWidth;
        curtain.classList.add('phase-enter');

        // PHASE 2 & 3: Panels Meet in Center & Center Transformation (at 580ms)
        setTimeout(() => {
            curtain.classList.add('phase-transform');

            // Audio: Phase 3 Center Polarity Transformation Chime
            if (soundEnabled && typeof playTone === 'function') {
                playTone(nextTheme === 'light' ? 680 : 320, 'sine', 0.25, 0.06);
            }

            // PHASE 5: Activate New Theme Underneath while 100% occluded (at 880ms)
            setTimeout(() => {
                applyThemeUI(nextTheme, false);
                try {
                    localStorage.setItem('portfolio-theme', nextTheme);
                } catch (e) {}
            }, 300); // 580ms + 300ms = 880ms (center of transformation)

            // PHASE 6: Panels Part and Exit to Left & Right (at 1180ms)
            setTimeout(() => {
                curtain.classList.remove('phase-enter', 'phase-transform');
                curtain.classList.add('phase-exit');

                // Audio: Phase 6 Gate Opening Settle Chord
                if (soundEnabled && typeof playTone === 'function') {
                    playTone(nextTheme === 'light' ? 880 : 440, 'sine', 0.18, 0.05);
                }

                // Cleanup & Reset (at 1780ms)
                setTimeout(() => {
                    curtain.className = 'theme-transition-curtain';
                    isTransitioning = false;
                    setCanvasPausedByOverlay(false);
                }, 600); // 1180ms + 600ms = 1780ms

            }, 600); // 580ms + 600ms = 1180ms

        }, 580);
    }

    toggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
        triggerCinematicThemeSwitch(nextTheme);
    });
}

/* ==========================================================================
   2. WEB AUDIO SYNTHESIZER
   ========================================================================== */
let audioCtx = null;
let soundEnabled = true;
let hasUserInteracted = false;

function initWebAudio() {
    const soundToggle = document.getElementById('sound-toggle');
    if (!soundToggle) return;

    const markInteracted = () => { hasUserInteracted = true; };
    window.addEventListener('pointerdown', markInteracted, { once: true, passive: true });
    window.addEventListener('keydown', markInteracted, { once: true, passive: true });

    soundToggle.addEventListener('click', () => {
        hasUserInteracted = true;
        soundEnabled = !soundEnabled;
        const icon = soundToggle.querySelector('i');
        const span = soundToggle.querySelector('span');

        if (soundEnabled) {
            icon.className = 'fa-solid fa-volume-high';
            span.textContent = 'SFX ON';
            playTone(520, 'sine', 0.1);
        } else {
            icon.className = 'fa-solid fa-volume-xmark';
            span.textContent = 'SFX OFF';
        }
    });

    const interactiveSelector = '.btn, .nav-link, .vnav-rail-link, .vnav-link, .mobile-nav-link, .theme-toggle-btn, .sound-toggle-btn, .filter-btn, .side-rail-social-btn, .timeline-content, .discipline-card';
    let lastHoveredEl = null;

    document.addEventListener('pointerover', (e) => {
        if (!soundEnabled || !hasUserInteracted) return;
        const match = e.target.closest(interactiveSelector);
        if (match && match !== lastHoveredEl) {
            lastHoveredEl = match;
            playTone(420, 'sine', 0.03, 0.02);
        } else if (!match) {
            lastHoveredEl = null;
        }
    }, { passive: true });

    document.addEventListener('click', (e) => {
        if (!soundEnabled) return;
        if (e.target.closest(interactiveSelector)) {
            hasUserInteracted = true;
            playTone(650, 'sine', 0.08, 0.06);
        }
    }, { passive: true });
}

function playTone(freq, type = 'sine', duration = 0.1, vol = 0.08) {
    if (!soundEnabled || !hasUserInteracted) return;
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

        gain.gain.setValueAtTime(vol, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
        // AudioContext fallback
    }
}

/* ==========================================================================
   3. HERO ROLE TYPING CYCLER
   ========================================================================== */
function initHeroTyping() {
    const cycler = document.getElementById('role-cycler');
    if (!cycler) return;

    const roles = [
        "GAMEPLAY PROGRAMMER",
        "ZBRUSH SCULPTOR",
        "3D GENERALIST",
        "VR / XR ARCHITECT",
        "TECHNICAL ARTIST"
    ];

    let currentRoleIdx = 0;
    let charIdx = roles[0].length;
    let isDeleting = true;
    let typingSpeed = 85;

    function typeLoop() {
        const currentText = roles[currentRoleIdx];

        if (!isDeleting) {
            cycler.textContent = currentText.substring(0, charIdx + 1);
            charIdx++;
            if (charIdx === currentText.length) {
                isDeleting = true;
                setTimeout(typeLoop, 2200); // Pause on complete word
                return;
            }
            typingSpeed = 85;
        } else {
            cycler.textContent = currentText.substring(0, charIdx - 1);
            charIdx--;
            if (charIdx === 0) {
                isDeleting = false;
                currentRoleIdx = (currentRoleIdx + 1) % roles.length;
                setTimeout(typeLoop, 350); // Pause before next role starts typing
                return;
            }
            typingSpeed = 45;
        }

        setTimeout(typeLoop, typingSpeed);
    }

    // Begin cycling after initial view hold
    setTimeout(typeLoop, 2200);
}

/* ==========================================================================
   4. HERO PORTRAIT 3D PERSPECTIVE TILT & FLOATING CHIP PARALLAX (On-Demand rAF)
   ========================================================================== */
function initHeroPortraitParallax() {
    if (window.matchMedia('(hover: none)').matches) return;

    const stage = document.getElementById('hero-portrait-stage');
    const wrapper = document.getElementById('hero-portrait-wrapper');
    const chip1 = document.getElementById('chip-1');
    const chip2 = document.getElementById('chip-2');
    const chip3 = document.getElementById('chip-3');

    if (!stage || !wrapper) return;

    let targetRotX = 0;
    let targetRotY = 0;
    let currentRotX = 0;
    let currentRotY = 0;
    let stageRect = null;
    let rafId = null;

    function renderTilt() {
        currentRotX += (targetRotX - currentRotX) * 0.14;
        currentRotY += (targetRotY - currentRotY) * 0.14;

        wrapper.style.transform = `rotateX(${currentRotX.toFixed(2)}deg) rotateY(${currentRotY.toFixed(2)}deg)`;

        if (Math.abs(targetRotX - currentRotX) > 0.02 || Math.abs(targetRotY - currentRotY) > 0.02) {
            rafId = requestAnimationFrame(renderTilt);
        } else {
            currentRotX = targetRotX;
            currentRotY = targetRotY;
            wrapper.style.transform = (currentRotX === 0 && currentRotY === 0)
                ? ''
                : `rotateX(${currentRotX.toFixed(2)}deg) rotateY(${currentRotY.toFixed(2)}deg)`;
            rafId = null;
        }
    }

    function ensureRaf() {
        if (rafId === null) {
            rafId = requestAnimationFrame(renderTilt);
        }
    }

    stage.addEventListener('mouseenter', () => {
        stageRect = stage.getBoundingClientRect();
    }, { passive: true });

    stage.addEventListener('mousemove', (e) => {
        if (!stageRect) stageRect = stage.getBoundingClientRect();
        const centerX = stageRect.left + stageRect.width / 2;
        const centerY = stageRect.top + stageRect.height / 2;

        const deltaX = (e.clientX - centerX) / (stageRect.width / 2);
        const deltaY = (e.clientY - centerY) / (stageRect.height / 2);

        targetRotX = -deltaY * 12;
        targetRotY = deltaX * 12;

        if (chip1) chip1.style.transform = `translate3d(${(deltaX * -15).toFixed(1)}px, ${(deltaY * -15).toFixed(1)}px, 0)`;
        if (chip2) chip2.style.transform = `translate3d(${(deltaX * -22).toFixed(1)}px, ${(deltaY * -22).toFixed(1)}px, 0)`;
        if (chip3) chip3.style.transform = `translate3d(${(deltaX * -18).toFixed(1)}px, ${(deltaY * -18).toFixed(1)}px, 0)`;

        ensureRaf();
    }, { passive: true });

    stage.addEventListener('mouseleave', () => {
        stageRect = null;
        targetRotX = 0;
        targetRotY = 0;
        if (chip1) chip1.style.transform = '';
        if (chip2) chip2.style.transform = '';
        if (chip3) chip3.style.transform = '';
        ensureRaf();
    }, { passive: true });
}

/* ==========================================================================
   5. 21ST.DEV STYLE SPOTLIGHT & CARD TILT (rAF-Throttled + Cached Rects)
   ========================================================================== */
function initSpotlightAndTilt() {
    if (window.matchMedia('(hover: none)').matches) return;

    const cards = document.querySelectorAll('.spotlight-card');

    cards.forEach(card => {
        const isFlagship = card.classList.contains('flagship-card');
        let rect = null;
        let rafId = null;
        let lastX = 0;
        let lastY = 0;

        card.addEventListener('mouseenter', () => {
            rect = card.getBoundingClientRect();
            if (window.innerWidth > 992 && !isFlagship) {
                card.classList.add('is-tilting');
            }
        }, { passive: true });

        card.addEventListener('mousemove', (e) => {
            lastX = e.clientX;
            lastY = e.clientY;
            if (rafId !== null) return;

            rafId = requestAnimationFrame(() => {
                rafId = null;
                if (!rect) rect = card.getBoundingClientRect();
                const x = lastX - rect.left;
                const y = lastY - rect.top;

                card.style.setProperty('--mouse-x', `${x.toFixed(1)}px`);
                card.style.setProperty('--mouse-y', `${y.toFixed(1)}px`);

                if (window.innerWidth > 992 && !isFlagship) {
                    const centerX = rect.width * 0.5;
                    const centerY = rect.height * 0.5;
                    const rotX = -((y - centerY) / centerY) * 6;
                    const rotY = ((x - centerX) / centerX) * 6;
                    card.style.transform = `perspective(800px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(0, -4px, 0)`;
                }
            });
        }, { passive: true });

        card.addEventListener('mouseleave', () => {
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            rect = null;
            card.classList.remove('is-tilting');
            if (window.innerWidth > 992 && !isFlagship) {
                card.style.transform = '';
            }
        }, { passive: true });
    });
}

/* ==========================================================================
   6. UNIFIED 120Hz / 144Hz SMOOTH SCROLL ENGINE
   Frame-rate independent exponential inertia (Lenis-style) + 0-lag UI sync
   ========================================================================== */
function initScrollEngine() {
    const navbar = document.getElementById('navbar');
    const sections = Array.from(document.querySelectorAll('section[id]'));
    const navLinks = Array.from(document.querySelectorAll('.vnav-rail-link, .vnav-link, .mobile-nav-link'));
    const progressBar = document.getElementById('scroll-progress');
    const heroSection = document.getElementById('hero');
    const portraitStage = document.getElementById('hero-portrait-stage');
    const heroContent = document.querySelector('.hero-content');
    const mobileToggle = document.getElementById('mobile-toggle');
    const mobileDrawer = document.getElementById('mobile-nav-drawer');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const enableSmoothWheel = !prefersReducedMotion && !isCoarsePointer;

    let sectionMetrics = [];
    let docScrollable = 1;
    let heroHeight = 800;
    let lastActiveSection = '';
    let heroWasPast = false;
    let scrollEndTimer = null;

    // 120Hz / 144Hz Inertial Smooth Scroll State
    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let smoothRafId = null;
    let lastSmoothTime = 0;
    let isProgrammaticScroll = false;
    let nativeScrollRafPending = false;
    const WHEEL_DAMPING = 10.5;   // Crisp, buttery glide across 60/120/144/240Hz
    const ANCHOR_DAMPING = 8.5;
    let activeDamping = WHEEL_DAMPING;

    function computeMetrics() {
        sectionMetrics = sections.map(sec => ({
            id: sec.id,
            top: sec.offsetTop,
            bottom: sec.offsetTop + sec.offsetHeight
        }));
        docScrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        heroHeight = heroSection ? Math.max(heroSection.offsetHeight, 1) : 800;
        targetY = Math.min(targetY, docScrollable);
        currentY = Math.min(currentY, docScrollable);
    }

    function markScrolling() {
        if (!document.body.classList.contains('is-scrolling')) {
            document.body.classList.add('is-scrolling');
        }
        clearTimeout(scrollEndTimer);
        scrollEndTimer = setTimeout(() => {
            document.body.classList.remove('is-scrolling');
        }, 110);
    }

    function syncScrollVisuals(scrollY) {
        // 1. GPU-only Scroll Progress Bar (scaleX)
        if (progressBar) {
            const ratio = Math.min(Math.max(scrollY / docScrollable, 0), 1);
            progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }

        // 2. Hero Scroll Parallax (only while hero is in/near viewport)
        if (portraitStage) {
            if (scrollY <= heroHeight + 80) {
                heroWasPast = false;
                const progress = Math.min(Math.max(scrollY / heroHeight, 0), 1);
                portraitStage.style.transform = `translate3d(0, ${(progress * 60).toFixed(2)}px, 0)`;
                portraitStage.style.opacity = `${(1 - progress * 0.6).toFixed(3)}`;
                if (heroContent) {
                    heroContent.style.transform = `translate3d(0, ${(progress * -30).toFixed(2)}px, 0)`;
                    heroContent.style.opacity = `${(1 - progress * 0.4).toFixed(3)}`;
                }
            } else if (!heroWasPast) {
                heroWasPast = true;
                portraitStage.style.transform = 'translate3d(0, 60px, 0)';
                portraitStage.style.opacity = '0.4';
                if (heroContent) {
                    heroContent.style.transform = 'translate3d(0, -30px, 0)';
                    heroContent.style.opacity = '0.6';
                }
            }
        }

        // 3. Active Navigation Highlight (mutate DOM only when section changes)
        let current = '';
        const scrollPos = scrollY + 180;
        const isBottom = scrollY >= docScrollable - 80;

        if (isBottom) {
            current = 'contact';
        } else if (scrollY < 120) {
            current = 'hero';
        } else {
            for (let i = 0; i < sectionMetrics.length; i++) {
                const m = sectionMetrics[i];
                if (scrollPos >= m.top && scrollPos < m.bottom) {
                    current = m.id;
                    break;
                }
            }
        }

        if (current && current !== lastActiveSection) {
            lastActiveSection = current;
            const targetHref = `#${current}`;
            for (let i = 0; i < navLinks.length; i++) {
                const link = navLinks[i];
                link.classList.toggle('active', link.getAttribute('href') === targetHref);
            }
        }
    }

    function stopSmoothScroll() {
        if (smoothRafId !== null) {
            cancelAnimationFrame(smoothRafId);
            smoothRafId = null;
        }
        lastSmoothTime = 0;
        isProgrammaticScroll = false;
    }

    function smoothScrollTick(now) {
        const dt = lastSmoothTime ? Math.min((now - lastSmoothTime) / 1000, 0.05) : (1 / 120);
        lastSmoothTime = now;

        const diff = targetY - currentY;
        if (Math.abs(diff) < 0.35) {
            currentY = targetY;
            isProgrammaticScroll = true;
            window.scrollTo(0, currentY);
            syncScrollVisuals(currentY);
            smoothRafId = null;
            lastSmoothTime = 0;
            requestAnimationFrame(() => { isProgrammaticScroll = false; });
            return;
        }

        const ease = 1 - Math.exp(-activeDamping * dt);
        currentY += diff * ease;

        isProgrammaticScroll = true;
        window.scrollTo(0, currentY);
        syncScrollVisuals(currentY);
        smoothRafId = requestAnimationFrame(smoothScrollTick);
    }

    function startSmoothScroll(damping = WHEEL_DAMPING) {
        activeDamping = damping;
        markScrolling();
        if (smoothRafId === null) {
            currentY = window.scrollY;
            lastSmoothTime = 0;
            smoothRafId = requestAnimationFrame(smoothScrollTick);
        }
    }

    const modals = Array.from(document.querySelectorAll('.modal-backdrop'));

    function isAnyModalOpen() {
        for (let i = 0; i < modals.length; i++) {
            if (modals[i].classList.contains('active')) return true;
        }
        return false;
    }

    if (enableSmoothWheel) {
        window.addEventListener('wheel', (e) => {
            if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
            if (isAnyModalOpen()) return;
            if (e.target && e.target.closest && e.target.closest('textarea, select, .modal-content')) return;

            e.preventDefault();

            let delta = e.deltaY;
            if (e.deltaMode === 1) delta *= 32;
            else if (e.deltaMode === 2) delta *= window.innerHeight;

            // Clamp huge spikes and scale slightly for crisp 120/144Hz feel
            delta = Math.max(-360, Math.min(360, delta)) * 1.08;

            if (smoothRafId === null) {
                currentY = window.scrollY;
                targetY = currentY;
            }
            targetY = Math.max(0, Math.min(targetY + delta, docScrollable));
            startSmoothScroll(WHEEL_DAMPING);
        }, { passive: false });

        // Cancel wheel inertia immediately on native keyboard/scrollbar/touch interactions
        window.addEventListener('keydown', (e) => {
            const keys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
            if (keys.includes(e.key)) {
                stopSmoothScroll();
                currentY = targetY = window.scrollY;
            }
        }, { passive: true });

        window.addEventListener('mousedown', (e) => {
            if (e.clientX >= document.documentElement.clientWidth) {
                stopSmoothScroll();
                currentY = targetY = window.scrollY;
            }
        }, { passive: true });

        window.addEventListener('touchstart', () => {
            stopSmoothScroll();
            currentY = targetY = window.scrollY;
        }, { passive: true });
    }

    // Smooth anchor navigation via same 120/144Hz engine
    document.addEventListener('click', (e) => {
        const anchor = e.target.closest('a[href^="#"]');
        if (!anchor) return;
        const hash = anchor.getAttribute('href');
        if (!hash || hash === '#') return;
        const targetEl = document.querySelector(hash);
        if (!targetEl) return;

        e.preventDefault();
        computeMetrics();
        const destY = Math.max(0, Math.min(targetEl.offsetTop, docScrollable));

        if (!enableSmoothWheel) {
            window.scrollTo(0, destY);
            syncScrollVisuals(destY);
            return;
        }
        currentY = window.scrollY;
        targetY = destY;
        startSmoothScroll(ANCHOR_DAMPING);
    });

    // Sync native scrolls (scrollbar drag, touch, keyboard)
    window.addEventListener('scroll', () => {
        if (isProgrammaticScroll) return;
        markScrolling();
        currentY = targetY = window.scrollY;
        if (!nativeScrollRafPending) {
            nativeScrollRafPending = true;
            requestAnimationFrame(() => {
                nativeScrollRafPending = false;
                syncScrollVisuals(window.scrollY);
            });
        }
    }, { passive: true });

    refreshScrollMetrics = () => {
        computeMetrics();
        syncScrollVisuals(window.scrollY);
    };

    let resizeTimer = null;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(refreshScrollMetrics, 150);
    }, { passive: true });

    if ('ResizeObserver' in window) {
        let roPending = false;
        const bodyRO = new ResizeObserver(() => {
            if (roPending) return;
            roPending = true;
            requestAnimationFrame(() => {
                roPending = false;
                computeMetrics();
            });
        });
        bodyRO.observe(document.body);
    }

    window.addEventListener('load', refreshScrollMetrics, { once: true });
    computeMetrics();
    syncScrollVisuals(window.scrollY);

    // Mobile drawer toggle
    if (mobileToggle && mobileDrawer) {
        mobileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = mobileDrawer.classList.toggle('active');
            const icon = mobileToggle.querySelector('i');
            if (icon) {
                icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
            }
        });

        const mobileLinks = mobileDrawer.querySelectorAll('.mobile-nav-link');
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileDrawer.classList.remove('active');
                const icon = mobileToggle.querySelector('i');
                if (icon) icon.className = 'fa-solid fa-bars';
            });
        });

        document.addEventListener('click', (e) => {
            if (!navbar.contains(e.target) && !mobileDrawer.contains(e.target)) {
                mobileDrawer.classList.remove('active');
                const icon = mobileToggle.querySelector('i');
                if (icon) icon.className = 'fa-solid fa-bars';
            }
        });
    }
}

/* ==========================================================================
   7. PORTFOLIO FILTER SYSTEM
   ========================================================================== */
function initPortfolioFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const gameCards = document.querySelectorAll('.game-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            gameCards.forEach(card => {
                const categories = (card.dataset.category || '').trim().split(/\s+/);
                const isMatch = (filter === 'all') || categories.includes(filter);

                if (isMatch) {
                    card.classList.remove('is-hidden');
                    card.style.display = 'flex';
                    requestAnimationFrame(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    });
                } else {
                    card.classList.add('is-hidden');
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    card.style.display = 'none';
                }
            });

            requestAnimationFrame(refreshScrollMetrics);
        });
    });
}

/* ==========================================================================
   8. PROJECT CASE STUDY DATA STORE (All 16 Projects)
   ========================================================================== */
const projectData = {
    'forgotten-train': {
        title: 'The Forgotten Train: VR Escape',
        subtitle: 'Virtual Reality Single-Player Puzzle Escape Game · 100% Solo Built from Scratch',
        engine: 'Unity 3D (URP), C#, XR Interaction Toolkit, 3D Spatial Audio, Blender 3D, Substance Painter',
        role: 'Solo Developer & 3D Artist (100% Made from Scratch: 3D Models, Textures, Code & UI)',
        image: 'assets/forgotten_train.webp',
        fallbackImage: 'assets/forgotten_train.webp',
        desc: 'An atmospheric single-player VR escape room set inside an accelerating vintage Victorian carriage hurtling through misty mountains. Handcrafted 100% independently from scratch: every 3D environment asset, mechanical puzzle prop, and carriage structure was manually modeled in Blender and textured in Substance Painter, paired with custom C# gameplay code, diegetic VR UI, tactile hand physics, and immersive spatial sound design.',
        gallery: [
            'assets/forgotten_train.webp',
            'assets/forgotten_train/train_1.webp',
            'assets/forgotten_train/train_2.webp',
            'assets/forgotten_train/train_3.webp',
            'assets/forgotten_train/train_4.webp',
            'assets/forgotten_train/train_5.webp',
            'assets/forgotten_train/train_6.webp'
        ],
        videoDemo: 'placeholder',
        contributions: [
            '100% Solo Development: Handcrafted every single component from scratch without premade asset packs — 3D modeling, texturing, C# programming, VR physics, and spatial UI.',
            '3D Modeling from Scratch: Hand-modeled the vintage Victorian train carriage, interior seating, luggage racks, clockwork mechanisms, keys, lockboxes, and brass gauges in Blender 3D.',
            'Custom PBR Texturing: Hand-authored all PBR material maps (weathered wood grains, polished brass, rusted iron gears, fabric upholstery, frosted glass) in Substance Painter.',
            'VR Physical Interactions: Architected core VR tactile mechanics using Unity XR Interaction Toolkit (two-handed object grabs, socket docking, rotational valves, pull levers, and physical keyhole turning).',
            'Diegetic In-Game UI / UX: Designed immersive in-world VR interfaces, tactile wrist dials, physical notebook clues, and custom haptic feedback for Meta Quest touch controllers.',
            'Atmospheric Soundscape: Engineered positional 3D spatial audio for train locomotion rhythms, steam pressure releases, wind whistling through carriage windows, and mechanical puzzle locks.'
        ],
        challenge: 'Designing tactile physical hand interactions and continuous grab physics in VR without grab jitter, tracking loss, or clipping through carriage walls, while optimizing volumetric interior lighting and draw calls for high-framerate VR headsets.',
        solution: 'Implemented custom kinematic grab overrides with continuous collision detection and spring-damped socket snapping. When the player manipulates puzzle dials and valves, rotational constraints and haptic feedback profiles provide tactile physical weight, while GPU instancing and occlusion culling maintain solid 90 FPS on Meta Quest.',
        specs: [
            { label: 'Role & Scope', val: '100% Solo Creator (Code, 3D Models, Textures, UI & Mechanics)' },
            { label: 'Workflow', val: '100% Made from Scratch (No Premade Asset Packs)' },
            { label: 'Art & Texturing', val: 'Blender 3D, Substance Painter (PBR Materials)' },
            { label: 'Engine & Pipeline', val: 'Unity 3D (URP), C#' },
            { label: 'Target Platforms', val: 'Meta Quest 2/3 / PC VR (SteamVR)' },
            { label: 'Audio & Acoustics', val: 'Unity 3D Spatial Audio & Positional Acoustics' },
            { label: 'Key Toolkits', val: 'XR Interaction Toolkit, Final IK, Physics Hands, Diegetic VR UI' }
        ]
    },
    'selah-charades': {
        title: 'Selah: Bible Charades',
        subtitle: '2D Mobile Party Game · Available on Google Play',
        engine: 'Unity 2D (C# / Mobile / URP)',
        role: 'Lead Unity Developer & Mechanics Programmer',
        image: 'assets/Selah.webp',
        playStoreUrl: 'https://play.google.com/store/apps/details?id=com.selah.bible.headsup.quiz.games&hl=en-US',
        desc: 'A commercial mobile party guessing game published on Google Play. Designed for rapid forehead gameplay where players guess displayed Bible terms using tilt gestures, with integrated in-game video recording, custom animations, remote content updates, and monetization.',
        gallery: [
            'assets/Selah.webp'
        ],
        contributions: [
            'Architected core game loop using gyroscope and accelerometer tilt inputs with noise filtering for accurate head-up and head-down pass/correct detection.',
            'Integrated Android Native Camera Video API to record player reactions during live gameplay, enabling post-round playback and social sharing.',
            'Created responsive UI/UX system adapting dynamically across multiple mobile screen ratios with punchy tweens and game juice.',
            'Implemented remote config card deck system enabling cloud delivery of new category packs without requiring full app store updates.',
            'Integrated Google Play In-App Purchases (IAP) and Google AdMob mediation for sustainable monetization.'
        ],
        challenge: 'Preventing false-positive tilt detections caused by rapid natural head movements or slight device shakes while maintaining zero-latency response when tipping forward to pass or backward to confirm correct.',
        solution: 'Built an acceleration hysteresis state machine with angle-threshold smoothing and dead-zone filtering, ensuring rock-solid gesture recognition across diverse Android hardware configurations.',
        specs: [
            { label: 'Platform', val: 'Android / Google Play Store (Live)' },
            { label: 'Engine', val: 'Unity 2D (C#)' },
            { label: 'Sensors', val: 'Gyroscope & Accelerometer Hysteresis State Machine' },
            { label: 'Media', val: 'Android Native Video Recording API' },
            { label: 'Monetization', val: 'Google Play IAP & AdMob Mediation' }
        ]
    },
    'jewel-crush': {
        title: 'Jewel Crush Quest: Match 3',
        subtitle: '2D Mobile Match-3 Game · Live on Google Play',
        engine: 'Unity 2D (C# / Mobile UI)',
        role: 'Gameplay Programmer & UI/UX Polish',
        image: 'assets/Jewel_Crush.webp',
        playStoreUrl: 'https://play.google.com/store/apps/details?id=com.kurlybrackets.jewelswap',
        desc: 'A vibrant match-3 mobile puzzle game on Google Play. Enhanced with polished player feedback, interactive tutorial sequences, clean UI panels, and optimized board cascading logic.',
        gallery: ['assets/Jewel_Crush.webp'],
        contributions: [
            'Refactored jewel grid evaluation algorithm for optimal cascading match detection and multi-combo chain multipliers.',
            'Engineered interactive onboarding tutorial overlay that guides first-time players through special jewel combos and booster mechanics.',
            'Designed modern animated popups, level-select maps, score meters, and reward collection screens.',
            'Integrated particle bursts, screen shakes, and audio soundscapes to elevate tactile player satisfaction ("game juice").'
        ],
        challenge: 'Maintaining stable 60 FPS performance on low-end Android devices during massive chained jewel cascading explosions with heavy particle emitters.',
        solution: 'Implemented object pooling for all particle bursts and jewel sprites, alongside batched canvas draws that reduced draw calls from 140+ down to under 25.',
        specs: [
            { label: 'Platform', val: 'Android / Google Play Store' },
            { label: 'Genre', val: 'Match-3 Puzzle / Casual' },
            { label: 'Key Systems', val: 'Cascading Match Algorithm, Interactive Tutorials, Object Pooling' },
            { label: 'Optimization', val: 'Canvas Draw Batching, Particle Pooling, 60 FPS Target' }
        ]
    },
    'block-puzzle': {
        title: '2468 Block Puzzle: 2048 Merge',
        subtitle: '2D Puzzle Game · Firebase Realtime Backend · Google Play',
        engine: 'Unity 2D (C# / Firebase Realtime)',
        role: 'Full Gameplay & Backend Developer',
        image: 'assets/Block_Puzzle.webp',
        playStoreUrl: 'https://play.google.com/store/apps/details?id=com.kurlybrackets.merge2048',
        desc: 'A 2048-inspired number-merging block puzzle featuring online competitive leaderboards, dynamic grid merging, interactive tutorials, and rewarded video ads.',
        gallery: ['assets/Block_Puzzle.webp'],
        contributions: [
            'Programmed sliding number block merge mechanics with recursive cascade evaluation.',
            'Integrated Firebase Authentication and Firebase Realtime Database for persistent global leaderboard score tracking.',
            'Built responsive HUD layouts with auto-scaling grid slots matching any phone display aspect ratio.',
            'Constructed interactive first-run tutorial system that dynamically detects player swipe gestures to demonstrate merging.'
        ],
        challenge: 'Ensuring cheat-proof, low-latency score submissions to Firebase Realtime Database while maintaining offline capability during network dropouts.',
        solution: 'Engineered a signed local state cache that verifies board move integrity before submitting scores, queuing pending uploads until network connectivity resumes.',
        specs: [
            { label: 'Platform', val: 'Android / Google Play Store' },
            { label: 'Backend', val: 'Firebase Authentication & Realtime Database' },
            { label: 'Key Features', val: 'Global Leaderboards, Swipe Pathing, Responsive Grid Scaling' }
        ]
    },
    'mr-greedy': {
        title: 'Mr Greedy: Ragdoll Punch',
        subtitle: '3D Physics Action Game · Character Ragdoll & Combat Tuning',
        engine: 'Unity 3D (C# / Physics Engine)',
        role: 'Core Mechanics & Physics Programmer',
        image: 'assets/Greedy_Ragdoll .webp',
        playStoreUrl: 'https://play.google.com/store/apps/details?id=com.mrgreedy.ragdollpunch',
        desc: 'A hilarious 3D action game featuring active ragdoll physics, spring-joint punch mechanics, dynamic impact camera shakes, interactive tutorial sequences, and cosmetics shop.',
        gallery: ['assets/Greedy_Ragdoll .webp'],
        contributions: [
            'Developed active ragdoll physics system blending baked animations with physical joint forces upon impact.',
            'Implemented spring-driven punch trajectory system with velocity-based hit reactions.',
            'Designed cinematic impact freeze frames, procedural camera shakes, and cartoon hit effects.',
            'Created character customization menu system with persistent skin unlock saves.'
        ],
        challenge: 'Balancing active ragdoll stability to prevent character collapse during locomotion while allowing exaggerated comedic knockbacks upon taking hits.',
        solution: 'Implemented configurable joint drive motors with angular spring dampers that dynamically decrease joint strength proportionally to received damage impulses.',
        specs: [
            { label: 'Engine', val: 'Unity 3D (C#)' },
            { label: 'Physics', val: 'Active Ragdolls, Configurable Joints, Dynamic Impulse Vectors' },
            { label: 'Juice', val: 'Impact Hit-Stun, Cinemachine Shakes, Particle Bursts' }
        ]
    },
    'snake-escape': {
        title: 'Snake Escape: Tap Out Puzzle',
        subtitle: '2D Logic Puzzle Game · Grid Collision & Directional Pathing',
        engine: 'Unity 2D (C# / Grid Algorithms)',
        role: 'Logic & Grid Collision Programmer',
        image: 'assets/Snake_Game.webp',
        desc: 'A strategic logic puzzle where players guide intertwined snakes out of tight grids without colliding into neighboring snakes or obstacles.',
        gallery: ['assets/Snake_Game.webp'],
        contributions: [
            'Built 2D grid path-traversal algorithm that checks head clearance before committing movement sequences.',
            'Implemented segmented body lerping system that smoothly pulls trailing body nodes along recorded path curves.',
            'Constructed progressive level loader with procedural obstacle placement and star ratings.',
            'Designed intuitive touch input handlers supporting tap-to-move and swipe-to-preview paths.'
        ],
        challenge: 'Handling simultaneous multi-tap inputs without causing two colliding snakes to enter the same grid cell concurrently.',
        solution: 'Engineered a reservation-based tile-locking system where tapped snakes immediately claim future path tiles, rejecting conflicting taps on intersecting trajectories.',
        specs: [
            { label: 'Engine', val: 'Unity 2D (C#)' },
            { label: 'Algorithms', val: 'Grid Path Traversal, Segmented Node Interpolation, Tile Reservation' },
            { label: 'Design', val: '100+ Progressive Puzzle Levels, Star Rating System' }
        ]
    },
    'cave-env': {
        title: 'Mystic Grotto: Subterranean Ruins',
        subtitle: 'Unreal Engine 5 · Lumen Real-Time Global Illumination & Nanite',
        engine: 'Unreal Engine 5 (Lumen, Nanite, Volumetrics)',
        role: 'Environment Artist & UE5 Lighting Specialist',
        image: 'assets/cave_env/cave_1.webp',
        desc: 'A cinematic subterranean environment created in Unreal Engine 5. Explores atmospheric lighting in deep cave spaces featuring sky shaft god-rays, crystalline mineral clusters, glowing flora, and real-time Lumen global illumination.',
        gallery: ['assets/cave_env/cave_1.webp'],
        contributions: [
            'Constructed natural cave architecture using high-density Nanite rock assets.',
            'Configured Lumen real-time global illumination with multi-bounce indirect light bouncing from ceiling openings.',
            'Authored volumetric fog shafts with Rayleigh scattering to produce dramatic light beam silhouettes.',
            'Placed emissive crystal formations acting as secondary localized light sources with subsurface scattering.'
        ],
        challenge: 'Balancing deep shadow contrast in cavern recesses without losing visibility or introducing Lumen light noise in dark corners.',
        solution: 'Tuned Lumen Scene Detail and final gather quality alongside subtle sky ambient skylight fill to preserve high-contrast cinematic mood without noisy blotches.',
        specs: [
            { label: 'Engine', val: 'Unreal Engine 5' },
            { label: 'Lighting', val: 'Lumen Real-Time GI, Volumetric Dust Fog, Emissive Crystals' },
            { label: 'Geometry', val: 'Nanite Virtualized High-Density Rock Meshes' }
        ]
    },
    'sword-stone-env': {
        title: 'Excalibur Sanctuary: Medieval Legend',
        subtitle: 'Blender 3D · Modeled & Textured from Scratch · PBR Materials',
        engine: 'Blender 3D (Cycles Rendering) & Substance Painter',
        role: '3D Modeler & PBR Texture Artist',
        image: 'assets/sword_stone/sword_1.webp',
        desc: 'A hero prop and environment composition inspired by Arthurian legend. The legendary blade is embedded in ancient granite surrounded by moss-covered stone masonry, weathered runic etchings, and golden hour volumetric sunbeams.',
        gallery: ['assets/sword_stone/sword_1.webp'],
        contributions: [
            'Modeled hero longsword with filigree crossguard, wire-wrapped grip, and engraved runic blade from scratch in Blender.',
            'Authored weathered steel, aged brass, and granite stone PBR materials with moss edge-wear in Substance 3D Painter.',
            'Built ruined stone circle environment with procedural ivy scattering and weathered flagstones.',
            'Lit the scene using cinematic 3-point lighting combined with atmospheric sunbeam volumetrics.'
        ],
        challenge: 'Achieving realistic edge-wear and oxidized weathering on the sword steel without losing its legendary polished sharpness.',
        solution: 'Layered procedural curvature maps with hand-painted stencil masks in Substance Painter, isolating corrosion to crevices while retaining crisp metallic reflections along blade bevels.',
        specs: [
            { label: 'Software', val: 'Blender 3D, Substance 3D Painter' },
            { label: 'Render Engine', val: 'Blender Cycles (Physically Based Shading)' },
            { label: 'Techniques', val: 'Subdivision Surface, Curvature Masking, Volumetric Sunbeams' }
        ]
    },
    'ruins-env': {
        title: 'Overgrown Sanctuary: Forgotten Ruins',
        subtitle: 'Unreal Engine 5 · Nanite Meshes & Foliage Scattering',
        engine: 'Unreal Engine 5 (Nanite, Lumen, Foliage Systems)',
        role: 'World Builder & Foliage Shader Artist',
        image: 'assets/overgrown_ruins/ruins_1.webp',
        desc: 'An ancient Gothic monastery reclaimed by nature over centuries. Built in UE5 featuring crumbling archways, ivy-draped masonry, wind-swaying foliage shaders, and warm sunset lighting.',
        gallery: [
            'assets/overgrown_ruins/ruins_1.webp',
            'assets/overgrown_ruins/ruins_2.webp'
        ],
        contributions: [
            'Assembled modular architectural ruins using high-fidelity Nanite stone pillars and broken vaulted ceilings.',
            'Authored two-sided foliage wind-flutter shaders in UE5 Material Graph with World Position Offset.',
            'Sculpted terrain blending gravel, cracked soil, and moss using 4-layer landscape painting materials.',
            'Configured atmospheric sunset sky atmosphere with directional solar rays filtering through archways.'
        ],
        challenge: 'Preventing foliage wind animations from causing unnatural stretching or clipping against solid masonry structures.',
        solution: 'Used vertex color masking in the foliage shader to pin root vertices firmly to stone surfaces while allowing progressive branch and leaf sway toward tips.',
        specs: [
            { label: 'Engine', val: 'Unreal Engine 5' },
            { label: 'Tech', val: 'World Position Offset Wind, Nanite Geometry, 4-Layer Landscape' },
            { label: 'Atmosphere', val: 'Golden Sunset Lighting, Volumetric Haze' }
        ]
    },
    'dungeon-env': {
        title: 'Catacombs of the Fallen: Modular Dungeon',
        subtitle: 'Blender & Unreal Engine 5 · Modular Architectural Level Kit',
        engine: 'Blender 3D & Unreal Engine 5 (Lumen, Point Lights)',
        role: 'Modular Kit Modeler & Lighting Artist',
        image: 'assets/dungeon/dungeon_1.webp',
        desc: 'A modular subterranean dungeon kit designed for game-ready level design. Features snap-aligned stone blocks, arched entryways, wall-mounted torch sconces, iron chain props, and dramatic candle point-lighting.',
        gallery: [
            'assets/dungeon/dungeon_1.webp',
            'assets/dungeon/dungeon_2.webp'
        ],
        contributions: [
            'Modeled 25+ modular wall, floor, pillar, arch, and ceiling assets on exact metric grid pivots for seamless snapping.',
            'Baked high-to-low poly normal maps from sculpted zBrush brick details onto optimized low-poly game meshes.',
            'Created modular prop set including wrought-iron chains, wooden barrels, torch brackets, and ritual altar.',
            'Set up dynamic candlelight flickering system with animated point lights and shadow casting.'
        ],
        challenge: 'Eliminating visible seam lines and light leaks along modular wall junctions when lit by intense point lights.',
        solution: 'Built overlapping tongue-and-groove edge geometries on all modular wall ends and snapped vertex normals to eliminate light bleeding across seams.',
        specs: [
            { label: 'Kit Scope', val: '25+ Snap-Ready Modular Assets on 1m Grid' },
            { label: 'Pipeline', val: 'Blender High/Low Poly, Substance Baker, UE5 Lumen' },
            { label: 'Lighting', val: 'Dynamic Candle Point Lights, Volumetric Shadows' }
        ]
    },
    'lighthouse-env': {
        title: 'Coastal Sentinel: Ocean Lighthouse',
        subtitle: 'Unity High Definition Render Pipeline (HDRP) · Dynamic Lighting & Volumetrics',
        engine: 'Unity HDRP, Volumetric Fog & Physically-Based Water System',
        role: 'Environment Artist & Unity HDRP Lighting Specialist',
        image: 'assets/environment/env_1.webp',
        desc: 'A cinematic coastal maritime environment designed and lit in Unity HDRP. Showcases an isolated stone watchtower lighthouse atop rugged sea cliffs, facing vast open ocean waters with physically simulated wave motion, volumetric clouds, sun-position lighting transitions, atmospheric haze, and distant seafaring vessels.',
        gallery: [
            'assets/environment/env_1.webp',
            'assets/environment/env_2.webp',
            'assets/environment/env_3.webp'
        ],
        contributions: [
            'Architected complete maritime coastline scene using Unity High Definition Render Pipeline (HDRP).',
            'Configured physically-based ocean water shader with sub-surface scattering, foam crests, and sun glint reflections.',
            'Created multi-state time-of-day sky profiles comparing Golden Sunset and High Noon solar angles.',
            'Implemented volumetric fog, atmospheric Rayleigh scattering, and dynamic cloud shadow layers.',
            'Sculpted and textured weathered coastal rock cliffs and lighthouse tower with PBR materials.'
        ],
        challenge: 'Simulating physically accurate ocean surface displacement, crest foam, and sun glint reflections simultaneously with heavy volumetric fog in Unity HDRP.',
        solution: 'Authored a custom vertex-displacement water shader interacting with HDRP volumetric fog volumes, featuring Fresnel reflections and wave crest mask buffers.',
        specs: [
            { label: 'Engine & Pipeline', val: 'Unity HDRP' },
            { label: 'Key Features', val: 'Physically Based Sky, Water Shader, Volumetrics, Rock Formations' },
            { label: 'Lighting Profiles', val: 'Sunset / Golden Hour, Midday Sun, Horizon Atmospheric Fog' }
        ]
    },
    'nordic-cabin': {
        title: 'Modern Nordic Cabin: 3D Model',
        subtitle: 'Blender 3D · Modeled & Textured 100% From Scratch · Architectural Rendering',
        engine: 'Blender 3D (Hard-Surface Modeling, Procedural Shaders, Cycles)',
        role: 'Solo 3D Artist (100% Modeled & Textured from Scratch)',
        image: 'assets/cabin/cabin_1.webp',
        desc: 'A modern A-frame Nordic wilderness cabin modeled from the ground up in Blender. Highlights precision architectural hard-surface modeling, charred timber timber-grain texturing, panoramic floor-to-ceiling glass materials, and atmospheric dusk lighting.',
        gallery: ['assets/cabin/cabin_1.webp'],
        contributions: [
            'Hand-modeled architectural framework including angled roof trusses, cantilevered deck, and chimney flue in Blender.',
            'Authored custom procedural PBR wood shader with charred Shou Sugi Ban finish and variable roughness.',
            'Built interior living room set visible through panoramic glass with furniture, warm interior illumination, and fireplace.',
            'Composed cinematic dusk render with warm interior glow contrasting against cool forest twilight.'
        ],
        challenge: 'Achieving realistic glass reflection and interior transmission without excessive Cycles render noise or blown-out highlights.',
        solution: 'Utilized Blender Light Paths node to separate camera-ray transmission from shadow rays, allowing bright interior light to pass through glass without caustic noise.',
        specs: [
            { label: 'Modeling', val: '100% Hand-Crafted in Blender (No Asset Packs)' },
            { label: 'Texturing', val: 'Procedural Wood, Metal, Glass Shaders' },
            { label: 'Lighting', val: 'Exterior Dusk HDRI + Warm 2700K Interior Point Lights' }
        ]
    },
    'isometric-house': {
        title: 'Stylized Isometric House',
        subtitle: 'Blender 3D · 6 Orthographic Camera Views · Hand-Crafted Geometry',
        engine: 'Blender 3D (Stylized Modeling, Custom Shaders, Cycles)',
        role: 'Stylized 3D Modeler & Texture Artist',
        image: 'assets/isometric_house/isometric_1.webp',
        desc: 'A charming stylized cottage diorama modeled in Blender. Features exaggerated proportions, terracotta roof tiles, timber framing, potted plants, and 6 distinct camera inspection angles demonstrating consistent geometry from all sides.',
        gallery: [
            'assets/isometric_house/isometric_1.webp',
            'assets/isometric_house/isometric_2.webp',
            'assets/isometric_house/isometric_3.webp',
            'assets/isometric_house/isometric_4.webp',
            'assets/isometric_house/isometric_5.webp',
            'assets/isometric_house/isometric_6.webp'
        ],
        contributions: [
            'Modeled complete cottage architecture with beveled stylized edges, dormer windows, and stone chimney.',
            'Created individual shingles with slight random rotation offsets to convey playful handcrafted character.',
            'Rendered 6 orthographic and perspective angles showcasing clean topology from every direction.',
            'Set up soft ambient occlusion and cheerful directional key light casting crisp stylized shadows.'
        ],
        challenge: 'Maintaining clean bevel highlights on low-to-mid poly stylized assets without messy shading artifacts or pinching.',
        solution: 'Utilized weighted normals modifiers with bevel weight control, ensuring perfectly flat face shading with crisp stylized edge bevels.',
        specs: [
            { label: 'Style', val: 'Stylized / Isometric Diorama' },
            { label: 'Views', val: '6 Comprehensive Render Angles (Isometric & Perspective)' },
            { label: 'Techniques', val: 'Weighted Normals, Handcrafted Shingles, Ambient Occlusion' }
        ]
    },
    'dragon-car': {
        title: 'Draco GT: 3D Concept Car',
        subtitle: 'Blender 3D · Interactive Before/After Comparison · Organic & Hard-Surface Fusion',
        engine: 'Blender 3D (Subdivision Surface, Sculpting, PBR Materials)',
        role: 'Vehicle & Creature Hybrid Concept Designer',
        image: 'assets/dragon_car/dragon_car_1.webp',
        comparison: {
            before: 'assets/dragon_car/dragon_car_before.webp',
            after: 'assets/dragon_car/dragon_car_after.webp',
            beforeLabel: 'Sculpt / Wireframe',
            afterLabel: 'Final PBR Render'
        },
        desc: 'An aerodynamic concept sports car fusing aggressive modern supercar lines with mythological dragon anatomy. Features biomechanical dragon wings, gold metallic body paint, organic tail fins, and an interactive before/after comparison slider.',
        gallery: [
            'assets/dragon_car/dragon_car_1.webp',
            'assets/dragon_car/dragon_car_2.webp',
            'assets/dragon_car/dragon_car_3.webp'
        ],
        contributions: [
            'Designed concept vehicle marrying automotive aerodynamics with organic creature anatomy.',
            'Modeled precision car bodywork using subdivision surface modeling with continuous reflection curve lines.',
            'Sculpted organic wing structures, scale textures, and tail fins integrated into rear spoiler.',
            'Created high-gloss metallic car paint shader with multi-stage clearcoat and gold flake.'
        ],
        challenge: 'Seamlessly blending hard-surface automotive panels with organic sculpted dragon wing membranes without visible topological seams.',
        solution: 'Employed hybrid retopology workflows, guiding edge loops from the car chassis directly into the wing root bones with matching subdivision densities.',
        specs: [
            { label: 'Concept', val: 'Supercar x Mythological Dragon Biomechanical Hybrid' },
            { label: 'Interactive', val: 'Real-Time Before/After Texture & Sculpt Slider' },
            { label: 'Shaders', val: 'Multi-layer Metallic Flake Car Paint, Matte Wing Membranes' }
        ]
    },
    'dragon-sculpt': {
        title: 'Fire Dragon: 3D Creature Sculpt',
        subtitle: 'Pixologic ZBrush · High-Poly Digital Sculpting & Anatomy',
        engine: 'Pixologic ZBrush (Digital Sculpting, Anatomy, PolyPaint)',
        role: 'High-Poly Digital Sculptor & Creature Artist',
        image: 'assets/dragon/dragon_1.webp',
        comparison: {
            before: 'assets/dragon/dragon_before.webp',
            after: 'assets/dragon/dragon_after.webp',
            beforeLabel: 'High-Poly Sculpt',
            afterLabel: 'Final Render'
        },
        desc: 'A high-detail organic fantasy dragon sculpt created in Pixologic ZBrush. Demonstrates creature anatomy, layered skin folds, muscular wing structures, facial horns, and dramatic fiery renders.',
        gallery: [
            'assets/dragon/dragon_1.webp',
            'assets/dragon/Dragon_2.webp',
            'assets/dragon/Dragon_3.webp',
            'assets/dragon/Dragon_4.webp'
        ],
        contributions: [
            'Sculpted full anatomical creature structure from ZSphere armature up to multi-million polygon mesh.',
            'Detailed individual horn ridges, facial scales, eyelid folds, and throat pouches.',
            'PolyPainted organic skin color variation with warm undertones, countershading, and chest highlights.',
            'Rendered dramatic three-quarter portraits with rim-light highlighting silhouette horn contours.'
        ],
        challenge: 'Maintaining anatomical realism and believable muscle tension across complex posed creature wings.',
        solution: 'Studied bat wing osteology and bird musculoskeletal anatomy, sculpting visible extensor tendons and stretched membrane skin folds across wing phalanges.',
        specs: [
            { label: 'Software', val: 'Pixologic ZBrush (DynaMesh, ZRemesher, PolyPaint)' },
            { label: 'Detail Level', val: 'High-Frequency Scale Detailing & Micro-Folds' },
            { label: 'Interactive', val: 'Real-Time Before/After High-Poly Sculpt Slider' }
        ]
    },
    'neon-bike': {
        title: 'Cyberpunk Neon Bike: 3D Textures',
        subtitle: 'Substance 3D Painter · PBR Materials & Emissive Lighting · 10 Render Angles',
        engine: 'Substance 3D Painter & Marmoset Toolbag (PBR Texturing, Emissive)',
        role: 'PBR Texture Artist & Lighting Specialist',
        image: 'assets/bike/bike_1.webp',
        fallbackImage: 'assets/bike/bike_1.webp',
        desc: 'A texturing showcase featuring a futuristic cyberpunk motorcycle. Demonstrates multi-layer PBR material authoring: scratched carbon fiber, weathered metallic engine blocks, rubber tire wear, emissive neon chassis trims, and 10 studio render angles.',
        gallery: [
            'assets/bike/bike_1.webp',
            'assets/bike/bike_2.webp',
            'assets/bike/bike_3.webp',
            'assets/bike/bike_4.webp',
            'assets/bike/bike_5.webp',
            'assets/bike/bike_6.webp',
            'assets/bike/bike_7.webp',
            'assets/bike/bike_8.webp',
            'assets/bike/bike_9.webp',
            'assets/bike/bike_10.webp'
        ],
        contributions: [
            'Authored complex multi-material PBR sets in Substance 3D Painter across multiple UV texture tiles.',
            'Created realistic surface wear: edge chipping on painted fairings, dust buildup in engine crevices, and tire tread scuffs.',
            'Configured vibrant emissive neon strip materials with bloom and glow interaction.',
            'Produced 10 comprehensive render angles showcasing every chassis, rim, handlebar, and engine detail.'
        ],
        challenge: 'Balancing intense emissive neon glow against subtle surface scratches so the glow doesn\'t wash out surface material detail.',
        solution: 'Authored fine micro-dust and finger smudge roughness masks over the emissive light bars, producing realistic physical light dispersion across dusty glass casings.',
        specs: [
            { label: 'Software', val: 'Substance 3D Painter, Marmoset Toolbag' },
            { label: 'Render Scope', val: '10 High-Resolution Studio Angles' },
            { label: 'Workflow', val: 'PBR Metallic/Roughness & Emissive Shading' }
        ]
    }
};

/* ==========================================================================
   9. CASE STUDY MODAL ENGINE
   ========================================================================== */
function initProjectModals() {
    const modal = document.getElementById('project-modal');
    const modalBody = document.getElementById('modal-body');
    const closeBtn = document.getElementById('modal-close');

    function openModal(gameKey) {
        const data = projectData[gameKey];
        if (!data) return;

        const roleBadgeHtml = data.role ? `
            <div style="margin: 0.6rem 0 0.8rem 0;">
                <span class="game-role-badge" style="font-size:0.85rem; padding: 0.4rem 0.8rem;"><i class="fa-solid fa-user-gear"></i> MY ROLE: ${data.role}</span>
            </div>
        ` : '';

        const contributionsHtml = data.contributions && data.contributions.length > 0 ? `
            <h4 style="font-family:var(--font-heading); font-size:1.25rem; margin-top:1.4rem; margin-bottom: 0.6rem; color:var(--text-main);">My Key Contributions</h4>
            <ul style="padding-left:1.4rem; margin-bottom:1.4rem; color:var(--text-secondary); line-height:1.8;">
                ${data.contributions.map(c => `<li style="margin-bottom:0.4rem;"><strong style="color:var(--text-main);">${c}</strong></li>`).join('')}
            </ul>
        ` : '';

        let challengeSolutionHtml = '';
        if (data.challenge && data.solution) {
            challengeSolutionHtml = `
                <div class="cs-callout-grid">
                    <div class="cs-challenge-box">
                        <div class="cs-challenge-title"><i class="fa-solid fa-triangle-exclamation"></i> TECHNICAL CHALLENGE</div>
                        <p style="font-size:0.92rem; color:var(--text-main); margin:0; line-height:1.6;">${data.challenge}</p>
                    </div>
                    <div class="cs-solution-box">
                        <div class="cs-solution-title"><i class="fa-solid fa-lightbulb"></i> ENGINEERED SOLUTION</div>
                        <p style="font-size:0.92rem; color:var(--text-main); margin:0; line-height:1.6;">${data.solution}</p>
                    </div>
                </div>
            `;
        }

        let videoHtml = '';
        if (data.videoDemo === 'placeholder') {
            videoHtml = `
                <div style="background: rgba(255,255,255,0.03); border: 2px dashed var(--border-glass); border-radius: var(--radius-sm); padding: 1.4rem; text-align: center; color: var(--text-secondary); margin: 1.2rem 0; display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
                    <i class="fa-solid fa-circle-play" style="font-size: 2rem; color: var(--cyan-primary);"></i>
                    <strong style="color:var(--text-main); font-size:0.95rem;">10–20s Gameplay Demo Video / GIF</strong>
                    <span style="font-size: 0.82rem; color: var(--text-dim);">[Gameplay Media Container &middot; Live Demo Asset Container]</span>
                </div>
            `;
        }

        const playStoreBtn = data.playStoreUrl ? `
            <a href="${data.playStoreUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-amber"><i class="fa-brands fa-google-play"></i> View on Google Play</a>
        ` : '';

        // Visual Media & Comparison Builder
        let visualMediaHtml = '';
        let comparisonHtml = '';

        if (data.comparison) {
            comparisonHtml = `
                <div class="texture-compare-wrapper">
                    <div class="texture-compare-header">
                        <span class="compare-title"><i class="fa-solid fa-sliders"></i> Interactive Comparison</span>
                        <span>Drag slider left/right</span>
                    </div>
                    <div class="texture-compare-container" id="texture-comparator">
                        <img src="${data.comparison.after}" alt="${data.comparison.afterLabel}" class="compare-img compare-img-after" loading="lazy" decoding="async">
                        <span class="compare-badge compare-badge-right">${data.comparison.afterLabel}</span>

                        <div class="compare-overlay" id="compare-overlay" style="width: 50%;">
                            <img src="${data.comparison.before}" alt="${data.comparison.beforeLabel}" class="compare-img compare-img-before" loading="lazy" decoding="async">
                            <span class="compare-badge compare-badge-left">${data.comparison.beforeLabel}</span>
                        </div>

                        <div class="compare-handle" id="compare-handle" style="left: 50%;">
                            <div class="compare-handle-button">
                                <i class="fa-solid fa-arrows-left-right"></i>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        if (data.gallery && data.gallery.length > 0) {
            visualMediaHtml = `
                <div class="modal-gallery-container">
                    <div class="modal-main-img-wrap">
                        <img id="modal-featured-img" src="${data.image}" alt="${data.title}" class="modal-img" loading="eager" decoding="async" onerror="this.onerror=null; this.src='${data.fallbackImage || data.image}';">
                    </div>
                    <div class="modal-gallery-strip">
                        ${data.gallery.map((imgSrc, idx) => `
                            <img src="${imgSrc}" class="gallery-thumb ${idx === 0 ? 'active' : ''}" data-full="${imgSrc}" alt="Angle ${idx + 1}" loading="lazy" decoding="async" onerror="this.style.display='none';">
                        `).join('')}
                    </div>
                    <span style="font-size:0.8rem; color:var(--text-dim); display:block; margin-top:0.3rem;"><i class="fa-solid fa-hand-pointer"></i> Click thumbnail to inspect high-resolution angle</span>
                </div>
            `;
        } else {
            visualMediaHtml = `<img src="${data.image}" alt="${data.title}" class="modal-img" loading="eager" decoding="async">`;
        }

        modalBody.innerHTML = `
            <div>
                <span style="color:var(--cyan-primary); font-family:var(--font-arcade); font-size:0.75rem;">${data.engine}</span>
                <h2 style="font-size:2.2rem; color:var(--text-main); margin-top:0.3rem;">${data.title}</h2>
                <p style="color:var(--text-secondary); font-size:1.05rem;">${data.subtitle}</p>
                ${roleBadgeHtml}
            </div>
            
            ${visualMediaHtml}

            ${comparisonHtml}

            ${videoHtml}
            
            <h4 style="font-family:var(--font-heading); font-size:1.25rem; margin-top:1rem; color:var(--text-main);">Project Overview</h4>
            <p style="font-size:1rem; color:var(--text-secondary); line-height:1.7;">${data.desc}</p>
            
            ${contributionsHtml}

            ${challengeSolutionHtml}
            
            <h4 style="font-family:var(--font-heading); font-size:1.25rem; margin-top:1.2rem; color:var(--text-main);">Technical Breakdown</h4>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:1rem; background:rgba(12, 16, 24, 0.85); padding:1.2rem; border-radius:8px; border:1px solid var(--border-glass);">
                ${data.specs.map(s => `
                    <div>
                        <span style="color:var(--text-dim); font-size:0.82rem; display:block;">${s.label}</span>
                        <strong style="color:var(--cyan-primary); font-size:0.92rem;">${s.val}</strong>
                    </div>
                `).join('')}
            </div>
            
            <div style="display:flex; gap:1rem; margin-top:1.6rem; flex-wrap:wrap;">
                ${playStoreBtn}
                <a href="#contact" class="btn btn-primary btn-modal-close-trigger"><i class="fa-solid fa-envelope"></i> Inquire About Project</a>
                <button class="btn btn-outline btn-modal-close-trigger"><i class="fa-solid fa-xmark"></i> Close Case Study</button>
            </div>
        `;

        if (data.comparison) {
            initComparisonSlider();
        } else {
            cleanupComparisonSlider();
        }

        modal.classList.add('active');
        setCanvasPausedByOverlay(true);
        playTone(620, 'sine', 0.1, 0.08);
    }

    function closeModal() {
        modal.classList.remove('active');
        cleanupComparisonSlider();
        setCanvasPausedByOverlay(false);
    }

    // Delegated click handler for inspect buttons and modal interactions
    document.addEventListener('click', (e) => {
        const inspectBtn = e.target.closest('.btn-inspect');
        if (inspectBtn) {
            e.preventDefault();
            const gameKey = inspectBtn.dataset.game;
            openModal(gameKey);
            return;
        }

        const thumb = e.target.closest('.gallery-thumb');
        if (thumb) {
            const mainImg = document.getElementById('modal-featured-img');
            if (mainImg && thumb.dataset.full) {
                mainImg.src = thumb.dataset.full;
                document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
                thumb.classList.add('active');
                playTone(500, 'sine', 0.04, 0.04);
            }
            return;
        }

        if (e.target.closest('.btn-modal-close-trigger') || e.target === closeBtn || e.target.closest('#modal-close') || e.target === modal) {
            closeModal();
        }
    });

    // Universal Escape Key Listener
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
}

/* ==========================================================================
   10. PROFILE PHOTO LIGHTBOX MODAL
   ========================================================================== */
function initProfileModal() {
    const trigger = document.getElementById('avatar-zoom-trigger');
    const profileModal = document.getElementById('profile-modal');
    const closeBtn = document.getElementById('profile-modal-close');
    if (!trigger || !profileModal) return;

    trigger.addEventListener('click', (e) => {
        e.preventDefault();
        profileModal.classList.add('active');
        setCanvasPausedByOverlay(true);
        playTone(600, 'sine', 0.08, 0.08);
    });

    const closeProfile = () => {
        profileModal.classList.remove('active');
        setCanvasPausedByOverlay(false);
    };

    if (closeBtn) {
        closeBtn.addEventListener('click', closeProfile);
    }

    profileModal.addEventListener('click', (e) => {
        if (e.target === profileModal) {
            closeProfile();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && profileModal.classList.contains('active')) {
            closeProfile();
        }
    });
}

/* ==========================================================================
   11. BEFORE/AFTER TEXTURE COMPARISON SLIDER (Leak-Free Listener Lifecycle)
   ========================================================================== */
let comparisonSliderCleanup = null;

function cleanupComparisonSlider() {
    if (typeof comparisonSliderCleanup === 'function') {
        comparisonSliderCleanup();
        comparisonSliderCleanup = null;
    }
}

function initComparisonSlider() {
    cleanupComparisonSlider();

    const container = document.getElementById('texture-comparator');
    const overlay = document.getElementById('compare-overlay');
    const handle = document.getElementById('compare-handle');
    if (!container || !overlay || !handle) return;

    let isDragging = false;
    let cachedRect = null;
    const beforeImg = overlay.querySelector('.compare-img-before');

    function syncImageWidth() {
        if (beforeImg) {
            beforeImg.style.width = `${container.clientWidth}px`;
        }
    }

    function updateSliderPosition(clientX) {
        const rect = cachedRect || container.getBoundingClientRect();
        let offsetX = clientX - rect.left;
        offsetX = Math.max(0, Math.min(offsetX, rect.width));

        const percentage = (offsetX / rect.width) * 100;
        overlay.style.width = `${percentage}%`;
        handle.style.left = `${percentage}%`;
    }

    function onPointerDown(e) {
        isDragging = true;
        cachedRect = container.getBoundingClientRect();
        syncImageWidth();
        const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0].clientX);
        updateSliderPosition(clientX);
    }

    function onPointerMove(e) {
        if (!isDragging) return;
        const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0].clientX);
        updateSliderPosition(clientX);
    }

    function onPointerUp() {
        isDragging = false;
        cachedRect = null;
    }

    container.addEventListener('mousedown', onPointerDown);
    container.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('mouseup', onPointerUp, { passive: true });
    window.addEventListener('touchend', onPointerUp, { passive: true });
    window.addEventListener('resize', syncImageWidth, { passive: true });

    comparisonSliderCleanup = () => {
        window.removeEventListener('mousemove', onPointerMove);
        window.removeEventListener('touchmove', onPointerMove);
        window.removeEventListener('mouseup', onPointerUp);
        window.removeEventListener('touchend', onPointerUp);
        window.removeEventListener('resize', syncImageWidth);
    };

    requestAnimationFrame(syncImageWidth);
}

/* ==========================================================================
   12. CONTACT FORM HANDLER (Formspree AJAX)
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;

        submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Transmitting...';
        submitBtn.disabled = true;

        const formData = new FormData(form);

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Message Delivered!';
                submitBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
                playTone(720, 'sine', 0.2, 0.12);
                form.reset();
            } else {
                throw new Error('Transmission failed');
            }
        } catch (error) {
            submitBtn.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Sending Failed';
            submitBtn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
        } finally {
            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.style.background = '';
                submitBtn.disabled = false;
            }, 4000);
        }
    });
}

/* ==========================================================================
   13. CUSTOM SCI-FI ARROW CURSOR (Zero-Lag 1:1 Hardware Response & Dynamic Aura)
   ========================================================================== */
function initCustomCursor() {
    if (window.matchMedia('(hover: none)').matches) return;

    const cursor = document.getElementById('custom-cursor');
    if (!cursor) return;

    let isVisible = false;
    let isHovering = false;

    function updatePosition(e) {
        cursor.style.transform = `translate3d(${e.clientX - 2}px, ${e.clientY - 2}px, 0)`;
        if (!isVisible) {
            cursor.style.opacity = '1';
            isVisible = true;
        }
    }

    // Single capture-phase pointermove listener (no duplicate mousemove)
    window.addEventListener('pointermove', updatePosition, { passive: true, capture: true });

    const interactiveSelectors = 'a, button, .btn, .filter-btn, .side-rail-social-btn, .gallery-thumb, .game-card, .discipline-card, .floating-chip, .nav-link, .vnav-rail-link, .vnav-link, .mobile-nav-link, .nav-avatar-btn, input, textarea, select, [role="button"]';

    document.addEventListener('pointerover', (e) => {
        const nextHover = Boolean(e.target.closest(interactiveSelectors));
        if (nextHover !== isHovering) {
            isHovering = nextHover;
            cursor.classList.toggle('is-hovering', isHovering);
        }
    }, { passive: true });

    document.addEventListener('pointerdown', () => cursor.classList.add('is-clicking'), { passive: true });
    document.addEventListener('pointerup', () => cursor.classList.remove('is-clicking'), { passive: true });

    document.addEventListener('mouseleave', () => {
        cursor.style.opacity = '0';
        isVisible = false;
    });
    document.addEventListener('mouseenter', () => {
        cursor.style.opacity = '1';
        isVisible = true;
    });
}

/* ==========================================================================
   14. INTERSECTION OBSERVER SCROLL REVEAL
   ========================================================================== */
function initScrollReveal() {
    document.querySelectorAll('.reveal-stagger > *').forEach(child => {
        if (!child.classList.contains('reveal')) {
            child.classList.add('reveal');
        }
    });

    const revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.04,
        rootMargin: '0px 0px 80px 0px'
    });

    revealEls.forEach(el => observer.observe(el));
}

/* ==========================================================================
   15. OFFSCREEN ANIMATION PAUSER (Stops decorative GPU work out of view)
   ========================================================================== */
function initOffscreenAnimationPauser() {
    const targets = document.querySelectorAll('#hero, #experience');
    if (!targets.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
        });
    }, { rootMargin: '120px 0px' });

    targets.forEach(el => observer.observe(el));
}

/* ==========================================================================
   16. MAGNETIC BUTTONS (rAF-Throttled + Cached Rects)
   ========================================================================== */
function initMagneticButtons() {
    if (window.matchMedia('(hover: none)').matches) return;

    const magneticBtns = document.querySelectorAll('.btn-primary, .btn-amber, .nav-hire-btn, .btn-hire-cta');

    magneticBtns.forEach(btn => {
        let rect = null;
        let rafId = null;
        let lastX = 0;
        let lastY = 0;

        btn.addEventListener('mouseenter', () => {
            rect = btn.getBoundingClientRect();
        }, { passive: true });

        btn.addEventListener('mousemove', (e) => {
            lastX = e.clientX;
            lastY = e.clientY;
            if (rafId !== null) return;

            rafId = requestAnimationFrame(() => {
                rafId = null;
                if (!rect) rect = btn.getBoundingClientRect();
                const centerX = rect.left + rect.width * 0.5;
                const centerY = rect.top + rect.height * 0.5;
                const dx = (lastX - centerX) * 0.28;
                const dy = (lastY - centerY) * 0.28;
                btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
            });
        }, { passive: true });

        btn.addEventListener('mouseleave', () => {
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            rect = null;
            btn.style.transform = '';
        }, { passive: true });
    });
}