document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

    /* ----------------------------------------------------------------------
       1. MOBILE NAVIGATION
       ---------------------------------------------------------------------- */
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (navToggle && navMenu) {
        const setMenuOpen = (open) => {
            navToggle.setAttribute('aria-expanded', String(open));
            navMenu.classList.toggle('is-open', open);
        };

        navToggle.addEventListener('click', () => {
            const expanded = navToggle.getAttribute('aria-expanded') === 'true';
            setMenuOpen(!expanded);
        });

        navMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setMenuOpen(false));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
                setMenuOpen(false);
                navToggle.focus();
            }
        });
    }

    // Active nav link highlight on scroll
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    if (navLinks.length && 'IntersectionObserver' in window) {
        const sectionMap = new Map();
        navLinks.forEach((link) => {
            const target = document.querySelector(link.getAttribute('href'));
            if (target) sectionMap.set(target, link);
        });

        const navObs = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        navLinks.forEach((l) => l.classList.remove('is-active'));
                        const activeLink = sectionMap.get(entry.target);
                        if (activeLink) activeLink.classList.add('is-active');
                    }
                });
            },
            { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
        );
        sectionMap.forEach((_, section) => navObs.observe(section));
    }

    /* ----------------------------------------------------------------------
       2. TORN PAPER SHEET PAGE TRANSITION (MAIN <-> DETAIL PAGES)
       ---------------------------------------------------------------------- */
    const transitionEl = document.getElementById('page-transition');
    const transitionLinks = document.querySelectorAll('[data-transition-link]');

    if (transitionEl && transitionLinks.length) {
        transitionLinks.forEach((link) => {
            link.addEventListener('click', (event) => {
                if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey ||
                    event.button !== 0
                ) {
                    return;
                }
                const href = link.getAttribute('href');
                if (!href) return;
                event.preventDefault();

                if (prefersReducedMotion || !hasGSAP) {
                    document.body.style.transition = 'opacity 0.18s ease';
                    document.body.style.opacity = '0';
                    setTimeout(() => {
                        window.location.href = href;
                    }, 180);
                    return;
                }

                gsap.fromTo(
                    transitionEl,
                    { yPercent: 110 },
                    {
                        yPercent: -10,
                        duration: 0.45,
                        ease: 'power3.inOut',
                        onComplete: () => {
                            window.location.href = href;
                        }
                    }
                );
            });
        });
    }

    /* ----------------------------------------------------------------------
       3. GSAP & SCROLLTRIGGER ANIMATIONS
       ---------------------------------------------------------------------- */
    if (!prefersReducedMotion && hasGSAP) {
        gsap.registerPlugin(ScrollTrigger);

        // Hero: PORTFOLIO letters slide up with bounce, face pops, hair sways in wind, arrow draws, signature loops
        const letters = gsap.utils.toArray('.portfolio-letter');
        const faceSlot = document.querySelector('.portfolio-face-slot');
        const arrowPaths = gsap.utils.toArray('.hero-arrow-svg .draw-path');
        const signature = document.querySelector('.hero-signature');

        if (letters.length) {
            const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

            heroTl.from(letters, {
                yPercent: 115,
                opacity: 0,
                duration: 0.65,
                stagger: 0.055,
                ease: 'back.out(1.7)'
            });

            if (faceSlot) {
                heroTl.from(
                    faceSlot,
                    {
                        scale: 0.25,
                        rotation: -18,
                        opacity: 0,
                        duration: 0.65,
                        ease: 'back.out(1.9)'
                    },
                    '-=0.25'
                );

                // Gentle wind sway on face illustration
                const faceImg = document.querySelector('.hero-face-img');
                if (faceImg) {
                    const windTl = gsap.timeline({
                        repeat: -1,
                        delay: 1.0,
                        defaults: { ease: 'sine.inOut' }
                    });
                    windTl
                        .to(faceImg, { rotation: 2.8, skewX: -3.8, x: 2, y: -1.5, scaleY: 1.02, duration: 0.9 })
                        .to(faceImg, { rotation: 1.0, skewX: -1.4, x: 0.6, y: -0.5, scaleY: 1.005, duration: 0.6 })
                        .to(faceImg, { rotation: 3.5, skewX: -4.6, x: 2.5, y: -2, scaleY: 1.025, duration: 0.7 })
                        .to(faceImg, { rotation: -1.5, skewX: 2.2, x: -1.2, y: 0.5, scaleY: 0.995, duration: 1.0 })
                        .to(faceImg, { rotation: 0, skewX: 0, x: 0, y: 0, scaleY: 1, duration: 0.9 });
                }
            }

            arrowPaths.forEach((path) => {
                const len = path.getTotalLength();
                gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
                heroTl.to(
                    path,
                    {
                        strokeDashoffset: 0,
                        duration: 0.45,
                        ease: 'power2.out'
                    },
                    '-=0.15'
                );
            });

            if (signature) {
                const fullText = signature.textContent || '';
                signature.setAttribute('aria-label', fullText);
                signature.textContent = '';

                const sigChars = Array.from(fullText).map((char) => {
                    const span = document.createElement('span');
                    span.className = 'sig-char';
                    span.setAttribute('aria-hidden', 'true');
                    span.textContent = char === ' ' ? '\u00A0' : char;
                    signature.appendChild(span);
                    return span;
                });

                gsap.set(sigChars, { opacity: 0, y: 14 });

                const sigLoop = gsap.timeline({
                    repeat: -1,
                    repeatDelay: 0.35,
                    delay: 0.9
                });

                sigLoop
                    .to(sigChars, {
                        opacity: 1,
                        y: 0,
                        duration: 0.28,
                        stagger: 0.05,
                        ease: 'back.out(1.6)'
                    })
                    .to(
                        sigChars,
                        {
                            opacity: 0,
                            y: -10,
                            duration: 0.22,
                            stagger: 0.025,
                            ease: 'power2.in'
                        },
                        '+=1.6'
                    );
            }
        }

        // Detail page entrance
        const detailHero = document.querySelector('.detail-hero');
        if (detailHero) {
            gsap.from('.detail-hero .detail-meta-tags, .detail-hero .detail-title, .detail-hero .detail-hand-note, .detail-cover-wrap', {
                y: 22,
                opacity: 0,
                duration: 0.55,
                stagger: 0.08,
                ease: 'power2.out'
            });
        }

        // Hello: Photoshop selection box draws itself, then 8 yellow square handles appear
        const selectionStage = document.getElementById('selection-stage');
        if (selectionStage) {
            const boxTl = gsap.timeline({
                scrollTrigger: {
                    trigger: selectionStage,
                    start: 'top 80%',
                    once: true
                }
            });

            boxTl
                .from('.sel-top', { scaleX: 0, duration: 0.28 })
                .from('.sel-right', { scaleY: 0, duration: 0.28 }, '-=0.1')
                .from('.sel-bottom', { scaleX: 0, duration: 0.28 }, '-=0.1')
                .from('.sel-left', { scaleY: 0, duration: 0.28 }, '-=0.1')
                .from('.sel-handle', {
                    scale: 0,
                    opacity: 0,
                    duration: 0.2,
                    stagger: 0.05,
                    ease: 'back.out(2)'
                });
        }

        // Skills: Tool tiles pop in with stagger (clearProps keeps all tiles identical size)
        const tiles = gsap.utils.toArray('.tool-tile');
        if (tiles.length) {
            gsap.from(tiles, {
                scale: 0.8,
                opacity: 0,
                duration: 0.28,
                stagger: 0.025,
                ease: 'back.out(1.4)',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: '.hello-skills-col',
                    start: 'top 88%',
                    once: true
                }
            });
        }

        // Stat counters (works on both main page and detail pages)
        gsap.utils.toArray('[data-count-type]').forEach((el) => {
            const type = el.getAttribute('data-count-type');
            ScrollTrigger.create({
                trigger: el,
                start: 'top 90%',
                once: true,
                onEnter: () => {
                    if (type === 'percent') {
                        const obj = { val: 0 };
                        const target = Number(el.getAttribute('data-target') || 312);
                        gsap.to(obj, {
                            val: target,
                            duration: 1.25,
                            ease: 'power2.out',
                            onUpdate: () => { el.textContent = `${Math.round(obj.val)}%`; }
                        });
                    } else if (type === 'int') {
                        const obj = { val: 0 };
                        const target = Number(el.getAttribute('data-target') || 20);
                        gsap.to(obj, {
                            val: target,
                            duration: 1.1,
                            ease: 'power2.out',
                            onUpdate: () => { el.textContent = String(Math.round(obj.val)); }
                        });
                    } else if (type === 'plus') {
                        const obj = { val: 0 };
                        const target = Number(el.getAttribute('data-target') || 57000);
                        gsap.to(obj, {
                            val: target,
                            duration: 1.25,
                            ease: 'power2.out',
                            onUpdate: () => { el.textContent = `${Math.round(obj.val).toLocaleString('en-US')}+`; }
                        });
                    } else if (type === 'comma') {
                        const obj = { val: 0 };
                        const target = Number(el.getAttribute('data-target') || 19900);
                        gsap.to(obj, {
                            val: target,
                            duration: 1.2,
                            ease: 'power2.out',
                            onUpdate: () => { el.textContent = Math.round(obj.val).toLocaleString('en-US'); }
                        });
                    } else if (type === 'range') {
                        const obj = { a: 0, b: 0 };
                        const aTarget = Number(el.getAttribute('data-start') || 50);
                        const bTarget = Number(el.getAttribute('data-end') || 80);
                        gsap.to(obj, {
                            a: aTarget,
                            b: bTarget,
                            duration: 1.2,
                            ease: 'power2.out',
                            onUpdate: () => { el.textContent = `${Math.round(obj.a)} to ${Math.round(obj.b)}`; }
                        });
                    } else if (type === 'decimal') {
                        const obj = { val: 0 };
                        const target = Number(el.getAttribute('data-target') || 1.1);
                        const suffix = el.getAttribute('data-suffix') || 'M+';
                        gsap.to(obj, {
                            val: target,
                            duration: 1.2,
                            ease: 'power2.out',
                            onUpdate: () => { el.textContent = `${obj.val.toFixed(1)}${suffix}`; }
                        });
                    }
                }
            });
        });

        // Polaroid drop-in per grid
        gsap.utils.toArray('.polaroid-grid').forEach((grid) => {
            const cards = grid.querySelectorAll('.polaroid-wrap');
            if (!cards.length) return;
            gsap.from(cards, {
                y: -48,
                opacity: 0,
                duration: 0.65,
                stagger: 0.09,
                ease: 'bounce.out',
                scrollTrigger: {
                    trigger: grid,
                    start: 'top 84%',
                    once: true
                }
            });
        });

        // Tickets print-in slide animation
        const tickets = gsap.utils.toArray('.ticket-wrap');
        if (tickets.length) {
            gsap.from(tickets, {
                y: 34,
                opacity: 0,
                duration: 0.5,
                stagger: 0.08,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: '.tickets-grid',
                    start: 'top 84%',
                    once: true
                }
            });
        }
    }

    /* ----------------------------------------------------------------------
       4. CUTOUT PARALLAX & MAGNETIC CONTACT PILL BUTTONS
       ---------------------------------------------------------------------- */
    if (!prefersReducedMotion) {
        const bodyCutout = document.querySelector('.body-cutout-img');
        const closeupCutout = document.querySelector('.closeup-cutout-img');

        if (bodyCutout || closeupCutout) {
            let rafId = null;
            let lastEvent = null;
            window.addEventListener(
                'mousemove',
                (event) => {
                    lastEvent = event;
                    if (rafId !== null) return;
                    rafId = requestAnimationFrame(() => {
                        rafId = null;
                        if (!lastEvent) return;
                        const nx = lastEvent.clientX / window.innerWidth - 0.5;
                        const ny = lastEvent.clientY / window.innerHeight - 0.5;

                        if (bodyCutout) {
                            bodyCutout.style.transform = `rotateY(${(nx * 10).toFixed(2)}deg) rotateX(${(-ny * 8).toFixed(2)}deg)`;
                        }
                        if (closeupCutout) {
                            closeupCutout.style.transform = `translate3d(${(nx * 20).toFixed(1)}px, ${(ny * 14).toFixed(1)}px, 0)`;
                        }
                    });
                },
                { passive: true }
            );
        }

        if ('DeviceOrientationEvent' in window && bodyCutout) {
            window.addEventListener(
                'deviceorientation',
                (event) => {
                    if (event.gamma == null || event.beta == null) return;
                    const gx = Math.max(-15, Math.min(15, event.gamma)) / 15;
                    const gy = Math.max(-15, Math.min(15, event.beta - 45)) / 15;
                    bodyCutout.style.transform = `rotateY(${(gx * 8).toFixed(2)}deg) rotateX(${(-gy * 6).toFixed(2)}deg)`;
                },
                { passive: true }
            );
        }

        // Magnetic follow within 12px on contact pill buttons
        document.querySelectorAll('.magnetic-btn').forEach((btn) => {
            const baseRot = btn.classList.contains('pill-black') ? '1deg' : '-1deg';
            btn.addEventListener('mousemove', (event) => {
                const rect = btn.getBoundingClientRect();
                const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 20;
                const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 16;
                const clampedX = Math.max(-12, Math.min(12, dx));
                const clampedY = Math.max(-12, Math.min(12, dy));
                btn.style.transform = `translate(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px) rotate(${baseRot})`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = `rotate(${baseRot})`;
            });
        });
    }

    /* ----------------------------------------------------------------------
       5. CIRCULAR BACK TO TOP STICKER BADGE (AFTER 600PX SCROLL)
       ---------------------------------------------------------------------- */
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        const updateBackToTop = () => {
            backToTopBtn.classList.toggle('is-visible', window.scrollY > 600);
        };
        window.addEventListener('scroll', updateBackToTop, { passive: true });
        updateBackToTop();

        backToTopBtn.addEventListener('click', () => {
            backToTopBtn.classList.add('is-zipping');
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
            setTimeout(() => backToTopBtn.classList.remove('is-zipping'), 450);
        });
    }

    /* ----------------------------------------------------------------------
       6. DETAIL PAGE LIGHTBOX (CLOSE BUTTON, ESCAPE, CLICK OUTSIDE)
       ---------------------------------------------------------------------- */
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');

    if (lightboxModal && lightboxImg) {
        let lastTrigger = null;
        const closeBtn = lightboxModal.querySelector('.lightbox-close');

        const openLightbox = (src, alt, trigger) => {
            lastTrigger = trigger;
            lightboxImg.src = src;
            lightboxImg.alt = alt;
            lightboxModal.removeAttribute('hidden');
            document.body.classList.add('modal-open');
            if (closeBtn) closeBtn.focus();
        };

        const closeLightbox = () => {
            if (lightboxModal.hasAttribute('hidden')) return;
            lightboxModal.setAttribute('hidden', '');
            document.body.classList.remove('modal-open');
            lightboxImg.src = '';
            lightboxImg.alt = '';
            if (lastTrigger) {
                lastTrigger.focus();
                lastTrigger = null;
            }
        };

        document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
            btn.addEventListener('click', () => {
                openLightbox(
                    btn.getAttribute('data-lightbox-src') || '',
                    btn.getAttribute('data-lightbox-alt') || 'Enlarged gallery image',
                    btn
                );
            });
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', closeLightbox);
        }

        lightboxModal.addEventListener('click', (event) => {
            if (event.target === lightboxModal) {
                closeLightbox();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !lightboxModal.hasAttribute('hidden')) {
                event.preventDefault();
                closeLightbox();
            }
        });
    }
});
