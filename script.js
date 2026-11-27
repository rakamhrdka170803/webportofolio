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

    /* ----------------------------------------------------------------------
       2. GSAP & SCROLLTRIGGER ANIMATIONS (DISABLED IF REDUCED MOTION)
       ---------------------------------------------------------------------- */
    if (!prefersReducedMotion && hasGSAP) {
        gsap.registerPlugin(ScrollTrigger);

        // Hero: PORTFOLIO letters slide up with bounce, face pops, arrow draws, signature types
        const letters = gsap.utils.toArray('.portfolio-letter');
        const faceSlot = document.querySelector('.portfolio-face-slot');
        const arrowPaths = gsap.utils.toArray('.hero-arrow-svg .draw-path');
        const signature = document.querySelector('.hero-signature');

        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        heroTl.from(letters, {
            yPercent: 115,
            opacity: 0,
            duration: 0.65,
            stagger: 0.055,
            ease: 'back.out(1.7)'
        });

        if (faceSlot) {
            heroTl.from(faceSlot, {
                scale: 0.25,
                rotation: -18,
                opacity: 0,
                duration: 0.65,
                ease: 'back.out(1.9)'
            }, '-=0.25');

            // Wind-blown hair animation (only hair layer sways and flutters in breeze)
            const hairLayer = document.querySelector('.hero-face-hair');
            if (hairLayer) {
                const windTl = gsap.timeline({
                    repeat: -1,
                    delay: 1.0,
                    defaults: { ease: 'sine.inOut' }
                });
                windTl
                    .to(hairLayer, {
                        rotation: 3.2,
                        skewX: -5,
                        x: 2.5,
                        y: -1.5,
                        scaleY: 1.025,
                        duration: 0.85
                    })
                    .to(hairLayer, {
                        rotation: 1.2,
                        skewX: -1.8,
                        x: 0.8,
                        y: -0.5,
                        scaleY: 1.01,
                        duration: 0.55
                    })
                    .to(hairLayer, {
                        rotation: 4.0,
                        skewX: -6.2,
                        x: 3.2,
                        y: -2.0,
                        scaleY: 1.03,
                        duration: 0.65
                    })
                    .to(hairLayer, {
                        rotation: -1.6,
                        skewX: 2.5,
                        x: -1.2,
                        y: 0.6,
                        scaleY: 0.995,
                        duration: 1.05
                    })
                    .to(hairLayer, {
                        rotation: 0,
                        skewX: 0,
                        x: 0,
                        y: 0,
                        scaleY: 1,
                        duration: 0.9
                    });
            }
        }

        arrowPaths.forEach((path) => {
            const len = path.getTotalLength();
            gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
            heroTl.to(path, {
                strokeDashoffset: 0,
                duration: 0.45,
                ease: 'power2.out'
            }, '-=0.15');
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
                .to(sigChars, {
                    opacity: 0,
                    y: -10,
                    duration: 0.22,
                    stagger: 0.025,
                    ease: 'power2.in'
                }, '+=1.6');
        }

        // Hello: Photoshop selection box draws itself, then 8 white handles appear 1 by 1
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
                .from('.sel-top',    { scaleX: 0, duration: 0.28 })
                .from('.sel-right',  { scaleY: 0, duration: 0.28 }, '-=0.1')
                .from('.sel-bottom', { scaleX: 0, duration: 0.28 }, '-=0.1')
                .from('.sel-left',   { scaleY: 0, duration: 0.28 }, '-=0.1')
                .from('.sel-handle', {
                    scale: 0,
                    opacity: 0,
                    duration: 0.2,
                    stagger: 0.05,
                    ease: 'back.out(2)'
                });
        }

        // Skills: Tool tiles pop in with stagger
        const tiles = gsap.utils.toArray('.tool-tile');
        if (tiles.length) {
            gsap.from(tiles, {
                scale: 0.65,
                opacity: 0,
                duration: 0.45,
                stagger: 0.045,
                ease: 'back.out(1.6)',
                scrollTrigger: {
                    trigger: '.tool-tiles',
                    start: 'top 84%',
                    once: true
                }
            });
        }

        // Torn paper edges move slightly on scroll
        gsap.utils.toArray('.torn-edge svg').forEach((svg, idx) => {
            gsap.to(svg, {
                xPercent: idx % 2 === 0 ? 3 : -3,
                ease: 'none',
                scrollTrigger: {
                    trigger: svg,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 0.6
                }
            });
        });

        // Stat counters animate when visible
        gsap.utils.toArray('.stat-number').forEach((el) => {
            const type = el.getAttribute('data-count-type');
            ScrollTrigger.create({
                trigger: el,
                start: 'top 88%',
                once: true,
                onEnter: () => {
                    if (type === 'percent') {
                        const obj = { val: 0 };
                        const target = Number(el.getAttribute('data-target') || 312);
                        gsap.to(obj, {
                            val: target,
                            duration: 1.3,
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
                        gsap.to(obj, {
                            val: target,
                            duration: 1.2,
                            ease: 'power2.out',
                            onUpdate: () => { el.textContent = `${obj.val.toFixed(1)}M+`; }
                        });
                    }
                }
            });
        });

        // Polaroids drop in from above and settle with small bounce
        const polaroids = gsap.utils.toArray('.polaroid-wrap');
        if (polaroids.length) {
            gsap.from(polaroids, {
                y: -55,
                opacity: 0,
                duration: 0.7,
                stagger: 0.1,
                ease: 'bounce.out',
                scrollTrigger: {
                    trigger: '.polaroid-grid',
                    start: 'top 82%',
                    once: true
                }
            });
        }
    }

    /* ----------------------------------------------------------------------
       3. MOUSE TILT & CUTOUT PARALLAX (RESPECTS REDUCED MOTION)
       ---------------------------------------------------------------------- */
    if (!prefersReducedMotion) {
        const bodyCutout = document.querySelector('.body-cutout-img');
        const closeupCutout = document.querySelector('.closeup-cutout-img');

        window.addEventListener('mousemove', (event) => {
            const nx = (event.clientX / window.innerWidth) - 0.5;
            const ny = (event.clientY / window.innerHeight) - 0.5;

            if (bodyCutout) {
                bodyCutout.style.transform = `rotateY(${(nx * 10).toFixed(2)}deg) rotateX(${(-ny * 8).toFixed(2)}deg)`;
            }

            if (closeupCutout) {
                closeupCutout.style.transform = `translate(${(nx * 22).toFixed(1)}px, ${(ny * 16).toFixed(1)}px)`;
            }
        }, { passive: true });

        if ('DeviceOrientationEvent' in window && bodyCutout) {
            window.addEventListener('deviceorientation', (event) => {
                if (event.gamma == null || event.beta == null) return;
                const gx = Math.max(-15, Math.min(15, event.gamma)) / 15;
                const gy = Math.max(-15, Math.min(15, event.beta - 45)) / 15;
                bodyCutout.style.transform = `rotateY(${(gx * 8).toFixed(2)}deg) rotateX(${(-gy * 6).toFixed(2)}deg)`;
            }, { passive: true });
        }
    }

    /* ----------------------------------------------------------------------
       4. KEYBOARD-ACCESSIBLE MODALS & SCREENSHOT LIGHTBOX
       ---------------------------------------------------------------------- */
    const modalTriggers = document.querySelectorAll('[data-modal-target]');
    const modals = document.querySelectorAll('.modal-overlay');
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');

    let activeModal = null;
    let lastModalTrigger = null;
    let lastLightboxTrigger = null;

    const getFocusable = (container) => {
        return Array.from(
            container.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.offsetParent !== null);
    };

    const syncBodyScroll = () => {
        const anyOpen = Array.from(modals).some((m) => !m.hasAttribute('hidden'));
        document.body.classList.toggle('modal-open', anyOpen);
    };

    const openModal = (modal, trigger = null) => {
        if (!modal) return;
        modal.removeAttribute('hidden');
        syncBodyScroll();

        if (modal === lightboxModal) {
            lastLightboxTrigger = trigger;
        } else {
            activeModal = modal;
            lastModalTrigger = trigger;
            const body = modal.querySelector('.modal-body');
            if (body) body.scrollTop = 0;
        }

        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) closeBtn.focus();
    };

    const closeModal = (modal) => {
        if (!modal || modal.hasAttribute('hidden')) return;
        modal.setAttribute('hidden', '');
        syncBodyScroll();

        if (modal === lightboxModal) {
            lightboxImg.src = '';
            lightboxImg.alt = '';
            if (lastLightboxTrigger) {
                lastLightboxTrigger.focus();
                lastLightboxTrigger = null;
            }
        } else {
            if (activeModal === modal) activeModal = null;
            if (lastModalTrigger) {
                lastModalTrigger.focus();
                lastModalTrigger = null;
            }
        }
    };

    modalTriggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const targetId = trigger.getAttribute('data-modal-target');
            openModal(document.getElementById(targetId), trigger);
        });
    });

    modals.forEach((modal) => {
        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => closeModal(modal));
        }

        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                closeModal(modal);
            }
        });
    });

    document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (!lightboxModal || !lightboxImg) return;
            lightboxImg.src = btn.getAttribute('data-lightbox-src') || '';
            lightboxImg.alt = btn.getAttribute('data-lightbox-alt') || 'Enlarged screenshot';
            openModal(lightboxModal, btn);
        });
    });

    document.addEventListener('keydown', (event) => {
        const topModal =
            lightboxModal && !lightboxModal.hasAttribute('hidden')
                ? lightboxModal
                : activeModal;

        if (!topModal) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            closeModal(topModal);
            return;
        }

        if (event.key === 'Tab') {
            const focusables = getFocusable(topModal);
            if (!focusables.length) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
});
