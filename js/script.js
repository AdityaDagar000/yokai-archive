document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const header = document.querySelector('header');

    if (header) {
        window.addEventListener('scroll', () => {
            header.classList.toggle('scrolled', window.pageYOffset > 50);
        }, { passive: true });
    }

    const primaryMenu = document.querySelector('#primary-menu');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');

    function closeMobileMenu() {
        if (!primaryMenu || !mobileMenuBtn) return;
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileMenuBtn.setAttribute('aria-label', 'Open menu');
        primaryMenu.classList.remove('active');
        mobileMenuBtn.querySelectorAll('span').forEach((span) => {
            span.style.transform = 'none';
            span.style.opacity = '1';
        });
    }

    if (primaryMenu && mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
            mobileMenuBtn.setAttribute('aria-expanded', String(!isOpen));
            mobileMenuBtn.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
            primaryMenu.classList.toggle('active');

            const spans = mobileMenuBtn.querySelectorAll('span');
            if (!isOpen) {
                spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });

        primaryMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMobileMenu);
        });
    }

    function observeFadeIn(elements) {
        if (!elements.length) return;

        if (prefersReducedMotion || typeof anime === 'undefined') {
            elements.forEach((el) => {
                el.style.opacity = '1';
                el.style.transform = 'none';
            });
            return;
        }

        // Set initial state
        elements.forEach((el) => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
        });

        const observer = new IntersectionObserver((entries) => {
            const intersectingEntries = entries.filter(entry => entry.isIntersecting);
            if (intersectingEntries.length === 0) return;

            const targets = [];
            intersectingEntries.forEach((entry) => {
                observer.unobserve(entry.target);
                targets.push(entry.target);
            });

            anime({
                targets: targets,
                opacity: [0, 1],
                translateY: [30, 0],
                delay: anime.stagger(100),
                duration: 800,
                easing: 'easeOutQuad'
            });
        }, { threshold: 0.1 });

        elements.forEach((el) => observer.observe(el));
    }



    observeFadeIn(document.querySelectorAll('.stat-card'));
    observeFadeIn(document.querySelectorAll('.featured-card'));

    document.querySelectorAll('.cta-button, .featured-card-button').forEach((button) => {
        button.addEventListener('click', (e) => {
            if (prefersReducedMotion || typeof anime === 'undefined') return;
            const rect = button.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const ripple = document.createElement('div');
            ripple.className = 'ripple';
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            button.appendChild(ripple);

            anime({
                targets: ripple,
                scale: [0, 8],
                opacity: [0.6, 0],
                duration: 600,
                easing: 'easeOutQuad',
                complete: () => {
                    ripple.remove();
                }
            });
        });
    });

    function createParticles() {
        const container = document.querySelector('.hero-bg .floating-particles');
        if (!container || prefersReducedMotion) return;

        const particleCount = 30;
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';

            const size = Math.random() * 3 + 1;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.top = `${Math.random() * 100}%`;
            particle.style.willChange = 'transform';

            container.appendChild(particle);

            if (typeof anime !== 'undefined') {
                anime({
                    targets: particle,
                    translateY: [0, -20],
                    duration: Math.random() * 10000 + 5000,
                    delay: Math.random() * 5000,
                    direction: 'alternate',
                    loop: true,
                    easing: 'easeInOutSine',
                });
            }
        }
    }

    function animateMoon() {
        const moon = document.querySelector('.hero-bg .moon');
        if (!moon || prefersReducedMotion || typeof anime === 'undefined') return;

        anime({
            targets: moon,
            rotate: 360,
            duration: 80000,
            easing: 'linear',
            loop: true,
        });
    }

    createParticles();
    animateMoon();

    initArchiveCards();

    // Archive card flip interactions (Creatures page)
    function initArchiveCards() {
        const archiveCards = document.querySelectorAll('.archive-card');
        if (!archiveCards.length) return;

        let isTouch = false;
        window.addEventListener('touchstart', () => {
            isTouch = true;
        }, { once: true, passive: true });

        const cardState = new WeakMap();

        function getState(card) {
            if (!cardState.has(card)) {
                cardState.set(card, { isFlipped: false, isAnimating: false });
            }
            return cardState.get(card);
        }

        function setFlippedState(card, flipped) {
            const state = getState(card);
            state.isFlipped = flipped;
            card.classList.toggle('is-flipped', flipped);
            card.setAttribute('aria-expanded', String(flipped));
            const back = card.querySelector('.archive-card-back');
            if (back) back.setAttribute('aria-hidden', String(!flipped));
        }

        function closeOtherCards(exceptCard) {
            archiveCards.forEach((other) => {
                if (other !== exceptCard && getState(other).isFlipped) {
                    flipCard(other, false);
                }
            });
        }

        function flipCard(card, toBack) {
            const state = getState(card);
            if (state.isAnimating || state.isFlipped === toBack) return;

            const inner = card.querySelector('.archive-card-inner');
            const img = card.querySelector('.archive-card-image img');
            if (!inner) return;

            state.isAnimating = true;

            if (prefersReducedMotion || typeof anime === 'undefined') {
                inner.style.transform = toBack ? 'rotateY(180deg)' : 'rotateY(0deg)';
                if (img) img.style.transform = 'scale(1)';
                setFlippedState(card, toBack);
                state.isAnimating = false;
                return;
            }

            anime.remove([inner, img].filter(Boolean));

            if (toBack) {
                anime.timeline({
                    complete: () => {
                        setFlippedState(card, true);
                        state.isAnimating = false;
                    }
                })
                    .add({
                        targets: img,
                        scale: 1.06,
                        duration: 200,
                        easing: 'easeOutQuad'
                    })
                    .add({
                        targets: inner,
                        rotateY: 180,
                        scale: [1, 0.97, 1],
                        duration: 650,
                        easing: 'easeInOutCubic'
                    }, '-=80')
                    .add({
                        targets: inner,
                        scale: 1,
                        duration: 120,
                        easing: 'easeOutQuad'
                    });
            } else {
                anime.timeline({
                    complete: () => {
                        setFlippedState(card, false);
                        state.isAnimating = false;
                    }
                })
                    .add({
                        targets: inner,
                        rotateY: 0,
                        scale: [1, 0.97, 1],
                        duration: 650,
                        easing: 'easeInOutCubic'
                    })
                    .add({
                        targets: img,
                        scale: 1,
                        duration: 200,
                        easing: 'easeOutQuad'
                    }, '-=120');
            }
        }

        archiveCards.forEach((card) => {
            card.addEventListener('mouseenter', () => {
                if (isTouch) return;
                closeOtherCards(card);
                flipCard(card, true);
            });

            card.addEventListener('mouseleave', () => {
                if (isTouch) return;
                flipCard(card, false);
            });

            card.addEventListener('click', (e) => {
                if (!isTouch) return;
                e.preventDefault();
                const state = getState(card);
                if (state.isFlipped) {
                    flipCard(card, false);
                } else {
                    closeOtherCards(card);
                    flipCard(card, true);
                }
            });

            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const state = getState(card);
                    if (state.isFlipped) {
                        flipCard(card, false);
                    } else {
                        closeOtherCards(card);
                        flipCard(card, true);
                    }
                }
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            archiveCards.forEach((card) => {
                if (getState(card).isFlipped) {
                    flipCard(card, false);
                    card.focus();
                }
            });
        });

        window.animateArchiveCardEntrance = function animateArchiveCardEntrance() {
            if (prefersReducedMotion || typeof anime === 'undefined') {
                archiveCards.forEach((card) => {
                    card.style.opacity = '1';
                    card.style.transform = 'none';
                });
                return;
            }

            archiveCards.forEach((card) => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(40px) scale(0.96)';
            });

            anime({
                targets: Array.from(archiveCards),
                opacity: [0, 1],
                translateY: [40, 0],
                scale: [0.96, 1],
                delay: anime.stagger(120),
                duration: 800,
                easing: 'easeOutExpo'
            });
        };

        // Fallback: ensure cards become visible if entrance animation does not run
        setTimeout(() => {
            archiveCards.forEach((card) => {
                if (parseFloat(getComputedStyle(card).opacity) < 0.1) {
                    card.style.opacity = '1';
                    card.style.transform = 'none';
                }
            });
        }, 3500);
    }

    const heroBg = document.querySelector('.hero-bg');
    if (heroBg && !prefersReducedMotion) {
        heroBg.addEventListener('mousemove', (e) => {
            const x = e.clientX / window.innerWidth;
            const y = e.clientY / window.innerHeight;
            heroBg.style.transform = `translateX(${-x * 30}px) translateY(${-y * 30}px)`;
        }, { passive: true });

        heroBg.addEventListener('mouseleave', () => {
            heroBg.style.transform = 'translateX(0px) translateY(0px)';
        });
    }

    // Horizontal Timeline Interactions and Anime.js Animations
    const timelineContainer = document.querySelector('.timeline-container');
    const timelineLine = document.querySelector('.timeline-line');
    const timelineItems = document.querySelectorAll('.timeline-item');
    const triggers = document.querySelectorAll('.timeline-trigger');

    let isTouch = false;
    window.addEventListener('touchstart', () => {
        isTouch = true;
    }, { passive: true });

    if (timelineContainer && timelineLine && typeof anime !== 'undefined') {
        if (prefersReducedMotion) {
            timelineLine.style.transform = 'translateY(-50%) scaleX(1)';
            triggers.forEach(t => t.style.opacity = '1');
        } else {
            // Set initial states before scroll-in
            triggers.forEach((trigger) => {
                trigger.style.opacity = '0';
            });
            timelineLine.style.transform = 'translateY(-50%) scaleX(0)';

            const entranceObserver = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        anime.timeline()
                            .add({
                                targets: timelineLine,
                                scaleX: [0, 1],
                                duration: 1200,
                                easing: 'easeOutExpo'
                            })
                            .add({
                                targets: Array.from(triggers),
                                opacity: [0, 1],
                                scale: [0.5, 1],
                                translateY: (el) => {
                                    const item = el.closest('.timeline-item');
                                    return item.classList.contains('above') ? [25, 0] : [-25, 0];
                                },
                                delay: anime.stagger(100),
                                duration: 800,
                                easing: 'easeOutBack'
                            }, '-=600');

                        entranceObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.05 }); // Lower threshold for guaranteed triggering

            entranceObserver.observe(timelineContainer);
        }
    }

    // Timeline item hover / click behavior
    timelineItems.forEach((item) => {
        const trigger = item.querySelector('.timeline-trigger');
        const card = item.querySelector('.dossier-card');
        const dot = item.querySelector('.timeline-dot');
        const pulse = item.querySelector('.timeline-dot-pulse');
        const year = item.querySelector('.timeline-year');
        const isAbove = item.classList.contains('above');
        const targetY = isAbove ? 12 : -12;

        function openDossier() {
            if (item.classList.contains('active-item')) return;

            // Close other dossiers first to ensure only one is open
            timelineItems.forEach((otherItem) => {
                if (otherItem !== item && otherItem.classList.contains('active-item')) {
                    closeOtherDossier(otherItem);
                }
            });

            item.classList.add('active-item');
            card.classList.add('active');
            trigger.setAttribute('aria-expanded', 'true');
            card.setAttribute('aria-hidden', 'false');

            if (prefersReducedMotion) {
                card.style.opacity = '1';
                card.style.transform = 'scale(1) translateX(-50%) translateY(0)';
                dot.style.backgroundColor = '#D4AF37';
                return;
            }

            anime.remove([card, pulse, year, dot]);

            // Animate card reveal
            anime({
                targets: card,
                opacity: [0, 1],
                scale: [0.92, 1],
                translateY: [targetY, 0],
                translateX: '-50%',
                duration: 350,
                easing: 'easeOutQuad'
            });

            // Pulse dot marker
            anime({
                targets: pulse,
                opacity: [0.8, 0],
                scale: [1, 2],
                duration: 1200,
                loop: true,
                easing: 'easeOutExpo'
            });

            // Scale up dot and change color to gold
            anime({
                targets: dot,
                scale: 1.25,
                backgroundColor: '#D4AF37',
                duration: 300,
                easing: 'easeOutQuad'
            });

            // Subtle year shift towards card
            anime({
                targets: year,
                translateY: isAbove ? -4 : 4,
                duration: 300,
                easing: 'easeOutQuad'
            });
        }

        function closeDossier() {
            if (!item.classList.contains('active-item')) return;

            item.classList.remove('active-item');
            trigger.setAttribute('aria-expanded', 'false');
            card.setAttribute('aria-hidden', 'true');

            if (prefersReducedMotion) {
                card.style.opacity = '0';
                card.style.transform = `scale(0.92) translateX(-50%) translateY(${targetY}px)`;
                card.classList.remove('active');
                dot.style.backgroundColor = '#D94F4F';
                return;
            }

            anime.remove([card, pulse, year, dot]);

            // Animate card hide
            anime({
                targets: card,
                opacity: 0,
                scale: 0.92,
                translateY: targetY,
                translateX: '-50%',
                duration: 300,
                easing: 'easeInQuad',
                complete: () => {
                    card.classList.remove('active');
                }
            });

            // Stop pulse
            anime({
                targets: pulse,
                opacity: 0,
                scale: 0.6,
                duration: 200,
                easing: 'easeInQuad'
            });

            // Reset dot scale and color
            anime({
                targets: dot,
                scale: 1,
                backgroundColor: '#D94F4F',
                duration: 300,
                easing: 'easeOutQuad'
            });

            // Reset year position
            anime({
                targets: year,
                translateY: 0,
                duration: 300,
                easing: 'easeOutQuad'
            });
        }

        // Desktop hover triggers (only activates if touch is not active)
        item.addEventListener('mouseenter', () => {
            if (isTouch) return;
            openDossier();
        });
        item.addEventListener('mouseleave', () => {
            if (isTouch) return;
            closeDossier();
        });

        // Touch/Click triggers (handles mobile/tablet tap + keyboard Space/Enter)
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            // On desktop with a mouse, ignore clicks since hover handles it
            if (!isTouch && e.clientX !== 0 && e.clientY !== 0) {
                return;
            }
            const isOpen = item.classList.contains('active-item');
            if (isOpen) {
                closeDossier();
            } else {
                openDossier();
            }
        });
    });

    // Helper to close other active dossiers
    function closeOtherDossier(otherItem) {
        const trigger = otherItem.querySelector('.timeline-trigger');
        const card = otherItem.querySelector('.dossier-card');
        const dot = otherItem.querySelector('.timeline-dot');
        const pulse = otherItem.querySelector('.timeline-dot-pulse');
        const year = otherItem.querySelector('.timeline-year');
        const isAbove = otherItem.classList.contains('above');
        const targetY = isAbove ? 12 : -12;

        otherItem.classList.remove('active-item');
        trigger.setAttribute('aria-expanded', 'false');
        card.setAttribute('aria-hidden', 'true');

        if (prefersReducedMotion) {
            card.style.opacity = '0';
            card.style.transform = `scale(0.92) translateX(-50%) translateY(${targetY}px)`;
            card.classList.remove('active');
            dot.style.backgroundColor = '#D94F4F';
            return;
        }

        anime.remove([card, pulse, year, dot]);

        anime({
            targets: card,
            opacity: 0,
            scale: 0.92,
            translateY: targetY,
            translateX: '-50%',
            duration: 300,
            easing: 'easeInQuad',
            complete: () => {
                card.classList.remove('active');
            }
        });

        anime({
            targets: pulse,
            opacity: 0,
            scale: 0.6,
            duration: 200,
            easing: 'easeInQuad'
        });

        anime({
            targets: dot,
            scale: 1,
            backgroundColor: '#D94F4F',
            duration: 300,
            easing: 'easeOutQuad'
        });

        anime({
            targets: year,
            translateY: 0,
            duration: 300,
            easing: 'easeOutQuad'
        });
    }

    // Dismiss active dossiers when clicking outside the timeline items
    document.addEventListener('click', () => {
        timelineItems.forEach((item) => {
            if (item.classList.contains('active-item')) {
                closeOtherDossier(item);
            }
        });
    });

    // Accessibility key listener: Escape to close the currently active dossier
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            timelineItems.forEach((item) => {
                if (item.classList.contains('active-item')) {
                    closeOtherDossier(item);
                    const trigger = item.querySelector('.timeline-trigger');
                    if (trigger) trigger.focus();
                }
            });
        }
    });

    // Loading Screen and Reveals Timeline
    const loader = document.getElementById('loader');
    const loaderLine = document.querySelector('.loader-line');
    const loaderLogo = document.querySelector('.loader-logo');

    if (loader && loaderLine && loaderLogo && typeof anime !== 'undefined') {
        if (prefersReducedMotion) {
            loader.style.display = 'none';
            runEntranceAnimations();
        } else {
            const loaderTimeline = anime.timeline({
                complete: () => {
                    loader.style.display = 'none';
                    runEntranceAnimations();
                }
            });

            loaderTimeline
                .add({
                    targets: loaderLine,
                    translateX: ['-100%', '0%'],
                    duration: 1000,
                    easing: 'easeInOutQuad'
                })
                .add({
                    targets: loaderLogo,
                    opacity: 0,
                    scale: 0.95,
                    duration: 400,
                    easing: 'easeInQuad'
                })
                .add({
                    targets: loader,
                    opacity: 0,
                    duration: 500,
                    easing: 'easeInQuad'
                }, '-=200');
        }
    } else {
        runEntranceAnimations();
    }

    function runEntranceAnimations() {
        if (prefersReducedMotion || typeof anime === 'undefined') {
            const navElements = document.querySelectorAll('header .logo, header .nav-links li, header .mobile-menu-btn');
            navElements.forEach(el => {
                el.style.opacity = '1';
                el.style.transform = 'none';
            });
            
            const heroTitleJapanese = document.querySelector('.hero-title span:first-child');
            const heroTitleEnglish = document.querySelector('.hero-title span:last-child');
            const heroSubtitle = document.querySelector('.hero-subtitle');
            const heroButton = document.querySelector('.hero .cta-button');
            if (heroTitleJapanese) heroTitleJapanese.style.opacity = '1';
            if (heroTitleEnglish) heroTitleEnglish.style.opacity = '1';
            if (heroSubtitle) heroSubtitle.style.opacity = '1';
            if (heroButton) heroButton.style.opacity = '1';

            const pageHeader = document.querySelector('.creatures-header, .records-header');
            if (pageHeader) {
                pageHeader.querySelectorAll('h1, p').forEach(el => {
                    el.style.opacity = '1';
                    el.style.transform = 'none';
                });
            }

            if (typeof window.animateArchiveCardEntrance === 'function') {
                window.animateArchiveCardEntrance();
            }
            return;
        }

        const navLogo = document.querySelector('header .logo');
        const navItems = document.querySelectorAll('header .nav-links li');
        const mobileMenuBtn = document.querySelector('header .mobile-menu-btn');
        
        if (navLogo) { navLogo.style.opacity = '0'; navLogo.style.transform = 'translateY(-15px)'; }
        navItems.forEach(el => { el.style.opacity = '0'; el.style.transform = 'translateY(-15px)'; });
        if (mobileMenuBtn) { mobileMenuBtn.style.opacity = '0'; mobileMenuBtn.style.transform = 'translateY(-15px)'; }

        const mainTimeline = anime.timeline();

        // 1. Navigation Reveal
        mainTimeline.add({
            targets: [navLogo, mobileMenuBtn, ...Array.from(navItems)].filter(Boolean),
            opacity: [0, 1],
            translateY: [-15, 0],
            delay: anime.stagger(80),
            duration: 800,
            easing: 'easeOutQuad'
        });

        // 2. Hero Title Reveal (index.html) or Page Header Reveal (creatures.html/records.html)
        const heroTitleJapanese = document.querySelector('.hero-title span:first-child');
        const heroTitleEnglish = document.querySelector('.hero-title span:last-child');
        const heroSubtitle = document.querySelector('.hero-subtitle');
        const heroButton = document.querySelector('.hero .cta-button');
        
        const pageHeader = document.querySelector('.creatures-header, .records-header');

        if (heroTitleJapanese) {
            heroTitleJapanese.style.opacity = '0';
            heroTitleEnglish.style.opacity = '0';
            if (heroSubtitle) heroSubtitle.style.opacity = '0';
            if (heroButton) heroButton.style.opacity = '0';

            mainTimeline
                .add({
                    targets: heroTitleJapanese,
                    opacity: [0, 1],
                    translateY: [40, 0],
                    duration: 1200,
                    easing: 'easeOutExpo'
                }, '-=400')
                .add({
                    targets: heroTitleEnglish,
                    opacity: [0, 1],
                    translateY: [40, 0],
                    duration: 1200,
                    easing: 'easeOutExpo'
                }, '-=900')
                .add({
                    targets: heroSubtitle,
                    opacity: [0, 1],
                    translateY: [30, 0],
                    duration: 1000,
                    easing: 'easeOutExpo'
                }, '-=800')
                .add({
                    targets: heroButton,
                    opacity: [0, 1],
                    translateY: [30, 0],
                    duration: 1000,
                    easing: 'easeOutExpo'
                }, '-=700');
        } else if (pageHeader) {
            const headerTitle = pageHeader.querySelector('h1');
            const headerDesc = pageHeader.querySelector('p');
            if (headerTitle) headerTitle.style.opacity = '0';
            if (headerDesc) headerDesc.style.opacity = '0';

            mainTimeline
                .add({
                    targets: headerTitle,
                    opacity: [0, 1],
                    translateY: [30, 0],
                    duration: 1000,
                    easing: 'easeOutExpo'
                }, '-=400')
                .add({
                    targets: headerDesc,
                    opacity: [0, 1],
                    translateY: [20, 0],
                    duration: 1000,
                    easing: 'easeOutExpo'
                }, '-=700');

            if (typeof window.animateArchiveCardEntrance === 'function') {
                mainTimeline.add({
                    duration: 200,
                    complete: () => window.animateArchiveCardEntrance()
                }, '-=400');
            }
        } else if (typeof window.animateArchiveCardEntrance === 'function') {
            window.animateArchiveCardEntrance();
        }
    }
});
