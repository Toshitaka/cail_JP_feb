/**
 * Symbiotic Spark Animations
 * GSAP-powered cinematic opening, kinetic typography, and scroll effects
 */

// Wait for DOM and GSAP to be ready
document.addEventListener('DOMContentLoaded', () => {
    // Check if GSAP is loaded
    if (typeof gsap === 'undefined') {
        console.warn('GSAP not loaded, animations disabled');
        return;
    }

    // Register ScrollTrigger plugin
    if (typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
    }

    initCinematicOpening();
    initKineticTypography();
    initScrollAnimations();
    initMicroInteractions();
    initOrbitInteractions();
});

/**
 * Phase 2: Cinematic Opening
 * AI "awakening" effect with text generation
 */
function initCinematicOpening() {
    const hero = document.querySelector('.hero');
    const heroLabel = document.querySelector('.hero__label');
    const heroTitle = document.querySelector('.hero__title');
    const heroSubtitle = document.querySelector('.hero__subtitle');
    const heroCta = document.querySelector('.hero__cta');
    const heroScroll = document.querySelector('.hero__scroll');

    if (!hero) return;

    // Initial state - everything hidden
    gsap.set([heroLabel, heroTitle, heroSubtitle, heroCta, heroScroll], {
        opacity: 0,
        y: 30
    });

    // Create the awakening timeline
    const tl = gsap.timeline({
        delay: 0.5
    });

    // Label appears first (like a system status)
    tl.to(heroLabel, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power2.out'
    });

    // Title appears with staggered words
    const titleWords = heroTitle.innerHTML.split(/(<br>|\s+)/).filter(w => w.trim());
    heroTitle.innerHTML = titleWords.map(word => {
        if (word === '<br>') return '<br>';
        return `<span class="word">${word}</span>`;
    }).join(' ');

    gsap.set('.hero__title .word', { opacity: 0, y: 20, display: 'inline-block' });

    tl.to('.hero__title', {
        opacity: 1,
        duration: 0.1
    }, '+=0.3');

    tl.to('.hero__title .word', {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power2.out',
        stagger: 0.08
    }, '-=0.1');

    // Subtitle fades in
    tl.to(heroSubtitle, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power2.out'
    }, '-=0.3');

    // CTA appears
    tl.to(heroCta, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power2.out'
    }, '-=0.4');

    // Scroll indicator
    tl.to(heroScroll, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power2.out'
    }, '-=0.2');
}

/**
 * Phase 3: Kinetic Typography
 * Words that feel alive with motion accents on keywords
 */
function initKineticTypography() {
    // Highlight keywords with CSS class only (no continuous animation)
    const keywords = ['キャラクター', '再発明', 'AI'];

    document.querySelectorAll('.hero__title .word').forEach(word => {
        const text = word.textContent;

        keywords.forEach(keyword => {
            if (text.includes(keyword)) {
                word.classList.add('keyword');
                // Static glow via CSS, no JS animation loop
            }
        });
    });

    // No floating animation - reduces GPU load
}

/**
 * Phase 4: Scroll Animations
 * Seamless section transitions with fluid background transformation
 */
function initScrollAnimations() {
    if (typeof gsap === 'undefined') return;

    // Mission section - animate items immediately when visible
    // Using simple timeout for reliability
    setTimeout(() => {
        gsap.to('.mission-section', {
            opacity: 1,
            duration: 0.8
        });

        gsap.to('.mission-item', {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.2,
            ease: 'power2.out'
        });
    }, 500);

    // Business section
    gsap.from('.business__header', {
        scrollTrigger: {
            trigger: '.business-section',
            start: 'top 70%',
            toggleActions: 'play none none reverse'
        },
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: 'power2.out'
    });

    // Business cards with stagger
    gsap.from('.business-card', {
        scrollTrigger: {
            trigger: '.business-grid',
            start: 'top 70%',
            toggleActions: 'play none none reverse'
        },
        y: 40,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power2.out'
    });

    // Parallax effect on scroll
    gsap.to('.hero__content', {
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
        },
        y: 100,
        opacity: 0.3
    });
}

/**
 * Phase 5: Micro Interactions
 * Buttons that respond with AI-like delight
 */
function initMicroInteractions() {
    // CTA button hover effect
    const cta = document.querySelector('.hero__cta');
    if (cta) {
        cta.addEventListener('mouseenter', () => {
            gsap.to(cta, {
                scale: 1.05,
                duration: 0.3,
                ease: 'power2.out'
            });
            gsap.to(cta.querySelector('svg'), {
                x: 5,
                duration: 0.3,
                ease: 'power2.out'
            });
        });

        cta.addEventListener('mouseleave', () => {
            gsap.to(cta, {
                scale: 1,
                duration: 0.3,
                ease: 'power2.out'
            });
            gsap.to(cta.querySelector('svg'), {
                x: 0,
                duration: 0.3,
                ease: 'power2.out'
            });
        });
    }

    // Navigation link hover effects
    document.querySelectorAll('.header__nav-link').forEach(link => {
        link.addEventListener('mouseenter', () => {
            gsap.to(link, {
                color: '#4A7CFF',
                duration: 0.2
            });
        });

        link.addEventListener('mouseleave', () => {
            gsap.to(link, {
                color: '',
                duration: 0.2
            });
        });
    });

    // Business card hover - subtle lift
    document.querySelectorAll('.business-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            gsap.to(card, {
                y: -5,
                boxShadow: '0 10px 40px rgba(74, 124, 255, 0.2)',
                duration: 0.3,
                ease: 'power2.out'
            });
        });

        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                y: 0,
                boxShadow: 'none',
                duration: 0.3,
                ease: 'power2.out'
            });
        });
    });

    // CTA links hover
    document.querySelectorAll('.cta__link').forEach(link => {
        link.addEventListener('mouseenter', () => {
            gsap.to(link, {
                scale: 1.02,
                backgroundColor: 'rgba(74, 124, 255, 0.1)',
                borderColor: '#4A7CFF',
                duration: 0.2
            });
        });

        link.addEventListener('mouseleave', () => {
            gsap.to(link, {
                scale: 1,
                backgroundColor: 'transparent',
                borderColor: '',
                duration: 0.2
            });
        });
    });
}

/**
 * Sound Effect (optional - can be enabled)
 */
function playSound(type) {
    // Placeholder for sound effects
    // Can be implemented with Web Audio API
    const sounds = {
        hover: { freq: 440, duration: 0.05 },
        click: { freq: 880, duration: 0.1 }
    };

    if (!sounds[type]) return;

    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.frequency.value = sounds[type].freq;
        gain.gain.value = 0.05;

        osc.start();
        osc.stop(ctx.currentTime + sounds[type].duration);
    } catch (e) {
        // Audio not available
    }
}

/**
 * Phase 6: Orbit Interactions
 * Interactive diagram where 4 elements interact to create product
 */
function initOrbitInteractions() {
    const orbitItems = document.querySelectorAll('.orbit__item');
    const detailCards = document.querySelectorAll('.detail-card');

    if (!orbitItems.length || !detailCards.length) return;

    let currentIndex = 0;
    let autoRotateInterval;

    function setActiveItem(index) {
        // Update orbit items
        orbitItems.forEach((item, i) => {
            if (i === index) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Update detail cards
        detailCards.forEach((card, i) => {
            if (i === index) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });

        currentIndex = index;
    }

    // Click/tap handlers
    orbitItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            setActiveItem(index);
            stopAutoRotate();
        });

        item.addEventListener('mouseenter', () => {
            setActiveItem(index);
            stopAutoRotate();
        });
    });

    // Auto-rotate function
    function startAutoRotate() {
        autoRotateInterval = setInterval(() => {
            const nextIndex = (currentIndex + 1) % 4;
            setActiveItem(nextIndex);
        }, 4000);
    }

    function stopAutoRotate() {
        if (autoRotateInterval) {
            clearInterval(autoRotateInterval);
            autoRotateInterval = null;
        }
        // Restart after 10 seconds of no interaction
        setTimeout(() => {
            if (!autoRotateInterval) {
                startAutoRotate();
            }
        }, 10000);
    }

    // Start auto-rotate when in view
    if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.create({
            trigger: '.business-orbit',
            start: 'top 80%',
            onEnter: () => startAutoRotate(),
            onLeave: () => stopAutoRotate(),
            onEnterBack: () => startAutoRotate(),
            onLeaveBack: () => stopAutoRotate()
        });
    } else {
        // Fallback: start immediately
        startAutoRotate();
    }

    // Orbit entrance animation - opacity only for reliability
    if (typeof gsap !== 'undefined') {
        gsap.to('.orbit__core', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
            delay: 0.3
        });

        gsap.to('.orbit__item', {
            opacity: 1,
            duration: 0.6,
            stagger: 0.12,
            ease: 'power2.out',
            delay: 0.5
        });
    } else {
        // Fallback: show immediately
        document.querySelectorAll('.orbit__core, .orbit__item').forEach(el => {
            el.style.opacity = '1';
        });
    }
}

