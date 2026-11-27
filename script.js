document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ----------------------------------------------------------------------
       1. MOBILE NAVIGATION TOGGLE
       ---------------------------------------------------------------------- */
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (navToggle && navMenu) {
        const setMenuOpen = (open) => {
            navToggle.setAttribute('aria-expanded', String(open));
            navMenu.classList.toggle('is-open', open);
        };

        navToggle.addEventListener('click', () => {
            const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
            setMenuOpen(!isExpanded);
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
       2. SCROLL REVEAL (RESPECTS PREFERS-REDUCED-MOTION)
       ---------------------------------------------------------------------- */
    const revealElements = document.querySelectorAll('.reveal');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealElements.forEach((el) => el.classList.add('is-visible'));
    } else {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
        );

        revealElements.forEach((el) => observer.observe(el));
    }

    /* ----------------------------------------------------------------------
       3. MODALS & SCREENSHOT LIGHTBOX (KEYBOARD & CLICK-OUTSIDE CLOSABLE)
       ---------------------------------------------------------------------- */
    const modalTriggers = document.querySelectorAll('[data-modal-target]');
    const modals = document.querySelectorAll('.modal-overlay');
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');

    let activeModal = null;
    let lastTriggerBeforeModal = null;
    let lastTriggerBeforeLightbox = null;

    const getFocusableElements = (container) => {
        return Array.from(
            container.querySelectorAll(
                'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
        ).filter((el) => el.offsetParent !== null);
    };

    const syncBodyScroll = () => {
        const anyOpen = Array.from(modals).some((m) => !m.hasAttribute('hidden'));
        document.body.classList.toggle('modal-open', anyOpen);
    };

    const openModal = (modal, triggerEl = null) => {
        if (!modal) return;
        modal.removeAttribute('hidden');
        syncBodyScroll();

        if (modal === lightboxModal) {
            lastTriggerBeforeLightbox = triggerEl;
        } else {
            activeModal = modal;
            lastTriggerBeforeModal = triggerEl;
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
            if (lastTriggerBeforeLightbox) {
                lastTriggerBeforeLightbox.focus();
                lastTriggerBeforeLightbox = null;
            }
        } else {
            if (activeModal === modal) activeModal = null;
            if (lastTriggerBeforeModal) {
                lastTriggerBeforeModal.focus();
                lastTriggerBeforeModal = null;
            }
        }
    };

    modalTriggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const targetId = trigger.getAttribute('data-modal-target');
            const targetModal = document.getElementById(targetId);
            openModal(targetModal, trigger);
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
            const focusables = getFocusableElements(topModal);
            if (focusables.length === 0) return;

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
