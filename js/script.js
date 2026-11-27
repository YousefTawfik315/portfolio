// =========================================================
// Yousef Ahmed — Portfolio interactions
// =========================================================
(() => {
    const $ = (s, p = document) => p.querySelector(s);
    const $$ = (s, p = document) => [...p.querySelectorAll(s)];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------- Year ----------
    const year = $('#year');
    if (year) year.textContent = new Date().getFullYear();

    // ---------- Theme toggle ----------
    const root = document.documentElement;
    const themeBtn = $('#themeToggle');
    const setThemeIcon = () => {
        themeBtn.innerHTML = root.dataset.theme === 'dark'
            ? '<i class="bi bi-sun"></i>' : '<i class="bi bi-moon-stars"></i>';
    };
    if (themeBtn) {
        setThemeIcon();
        themeBtn.addEventListener('click', () => {
            root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
            try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
            setThemeIcon();
        });
    }

    // ---------- Mobile menu ----------
    const menuBtn = $('#menuToggle');
    const navLinks = $('#navLinks');
    if (menuBtn && navLinks) {
        menuBtn.addEventListener('click', () => {
            const open = navLinks.classList.toggle('open');
            menuBtn.setAttribute('aria-expanded', String(open));
        });
        $$('a', navLinks).forEach(a => a.addEventListener('click', () => {
            navLinks.classList.remove('open');
            menuBtn.setAttribute('aria-expanded', 'false');
        }));
    }

    // ---------- Scroll: progress bar, nav state, back-to-top ----------
    const progress = $('#scrollProgress');
    const nav = $('#nav');
    const toTop = $('#toTop');
    const onScroll = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        const y = scrollY;
        if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
        if (nav) nav.classList.toggle('scrolled', y > 40);
        if (toTop) toTop.classList.toggle('show', y > 700);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (toTop) toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

    // ---------- Active nav link ----------
    const links = $$('.nav-links a');
    const sectionObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (!e.isIntersecting) return;
            links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => sectionObs.observe(s));

    // ---------- Reveal on scroll (with stagger inside grids) ----------
    $$('.mini-grid, .skills-grid, .cert-grid, .about-grid, .stats, .case-kpis, .problem-grid, .solution-grid, .pipeline, .kb-stats, .lf-grid').forEach(grid => {
        $$('.reveal', grid).forEach((el, i) => el.style.setProperty('--d', `${(i % 3) * 0.1}s`));
    });
    $$('.hero .reveal, .case-hero .reveal').forEach((el, i) => el.style.setProperty('--d', `${i * 0.08}s`));

    const revealObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('revealed');
                revealObs.unobserve(e.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(el => revealObs.observe(el));

    // ---------- Counters ----------
    const animateCounter = el => {
        const to = +el.dataset.to;
        const dec = +(el.dataset.decimals || 0);
        const suffix = el.dataset.suffix || '';
        const fmt = n => n.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
        if (reduceMotion) { el.textContent = fmt(to); return; }
        const dur = 1600;
        const start = performance.now();
        const tick = now => {
            const t = Math.min((now - start) / dur, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = fmt(t < 1 ? +(to * eased).toFixed(dec) : to);
            if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    };
    const counterObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) { animateCounter(e.target); counterObs.unobserve(e.target); }
        });
    }, { threshold: 0.6 });
    $$('.counter').forEach(c => counterObs.observe(c));

    // ---------- Typing roles ----------
    const typed = $('#typed');
    const roles = ['LLM Agents', 'Speech & Audio AI', 'Computer Vision', 'RAG Systems', 'Data Platforms'];
    if (typed && !reduceMotion) {
        let r = 0, c = roles[0].length, deleting = true;
        const loop = () => {
            const word = roles[r];
            if (deleting) {
                c--;
                if (c === 0) { deleting = false; r = (r + 1) % roles.length; }
            } else {
                c++;
                if (c === roles[r].length) { deleting = true; typed.textContent = roles[r]; return setTimeout(loop, 1800); }
            }
            typed.textContent = (deleting ? word : roles[r]).slice(0, c);
            setTimeout(loop, deleting ? 45 : 85);
        };
        setTimeout(loop, 2200);
    }

    // ---------- Marquee: duplicate content for a seamless loop ----------
    const track = $('.marquee-track');
    if (track) track.innerHTML += track.innerHTML;

    // ---------- Cursor spotlight on cards ----------
    $$('.mini-card, .skill-card, .project, .about-card, .stat-card, .problem-card, .feature-card, .kpi-tile').forEach(card => {
        card.classList.add('spot');
        card.addEventListener('pointermove', e => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - r.left}px`);
            card.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
    });

    // ---------- Magnetic buttons ----------
    if (!reduceMotion && matchMedia('(hover: hover)').matches) {
        $$('.magnetic').forEach(btn => {
            btn.addEventListener('pointermove', e => {
                const r = btn.getBoundingClientRect();
                const x = (e.clientX - r.left - r.width / 2) * 0.25;
                const y = (e.clientY - r.top - r.height / 2) * 0.35;
                btn.style.transform = `translate(${x}px, ${y}px)`;
            });
            btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
        });

        // Subtle parallax tilt on the hero photo
        const photo = $('.avatar-frame');
        const hero = $('.hero');
        if (photo && hero) {
            hero.addEventListener('pointermove', e => {
                const x = (e.clientX / innerWidth - 0.5) * 6;
                const y = (e.clientY / innerHeight - 0.5) * 6;
                photo.style.transform = `perspective(900px) rotateY(${x * 1.6}deg) rotateX(${-y * 1.6}deg)`;
            });
            hero.addEventListener('pointerleave', () => { photo.style.transform = ''; });
            
        }
    }

    // ---------- Inline video previews: autoplay in the frame while visible ----------
    $$('.video-preview').forEach(box => {
        const v = $('video', box);
        if (!v) return;
        v.muted = true; v.loop = true; v.playsInline = true;
        const hint = document.createElement('span');
        hint.className = 'paused-hint';
        hint.innerHTML = '<i class="bi bi-pause-fill"></i> Paused';
        box.appendChild(hint);
        box.dataset.userPaused = '0';
        // Click pauses / resumes in place (no pop-up)
        box.addEventListener('click', () => {
            if (v.paused) { box.dataset.userPaused = '0'; v.play().catch(() => {}); }
            else { box.dataset.userPaused = '1'; v.pause(); }
        });
        v.addEventListener('play', () => box.classList.remove('is-paused'));
        v.addEventListener('pause', () => box.classList.toggle('is-paused', box.dataset.userPaused === '1'));
    });
    const previewObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            const v = e.target;
            const box = v.closest('.video-preview');
            if (e.isIntersecting && !reduceMotion && box?.dataset.userPaused !== '1') v.play().catch(() => {});
            else if (!e.isIntersecting) v.pause();
        });
    }, { threshold: 0.35 });
    $$('.video-preview video').forEach(v => previewObs.observe(v));

    // ---------- Modals ----------
    const openModal = m => { m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; };
    const closeModal = m => {
        m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); document.body.style.overflow = '';
        const v = $('video', m); if (v) { v.pause(); }
    };

    const videoModal = $('#videoModal');
    const demoVideo = $('#demoVideo');
    $$('.demo-btn').forEach(btn => btn.addEventListener('click', () => {
        if (!videoModal || !demoVideo) return;
        demoVideo.src = btn.dataset.video;
        openModal(videoModal);
        demoVideo.play().catch(() => {});
    }));

    const certModal = $('#certModal');
    const certImg = $('#certModalImg');
    $$('.cert-card').forEach(card => card.addEventListener('click', () => {
        certImg.src = card.dataset.img;
        certImg.alt = $('h4', card).textContent + ' certificate';
        openModal(certModal);
    }));

    [videoModal, certModal].forEach(m => {
        if (!m) return;
        m.addEventListener('click', e => { if (e.target === m || e.target.closest('.modal-close')) closeModal(m); });
    });
    addEventListener('keydown', e => {
        if (e.key === 'Escape') $$('.modal.open').forEach(closeModal);
    });

    // ---------- Clickable project cards → case-study pages ----------
    $$('.project[data-href]').forEach(card => {
        card.addEventListener('click', e => {
            if (e.target.closest('a, button, video, .sound-video, .video-preview')) return;
            goTo(card.dataset.href);
        });
    });

    // ---------- Smooth page transition for internal page links ----------
    function goTo(url) {
        if (reduceMotion) { location.href = url; return; }
        document.body.classList.add('leaving');
        setTimeout(() => { location.href = url; }, 280);
    }
    $$('a[href$=".html"], a[href*=".html#"]').forEach(a => {
        a.addEventListener('click', e => {
            if (a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            goTo(a.getAttribute('href'));
        });
    });
    // Restore page if user comes back with the browser's back button
    addEventListener('pageshow', () => document.body.classList.remove('leaving'));

    // ---------- Tablet mock status cycle (case pages) ----------
    const cycle = $('.tm-cycle');
    if (cycle && !reduceMotion) {
        const states = ['Listening…', 'Thinking…', 'Ready'];
        let i = 0;
        setInterval(() => { i = (i + 1) % states.length; cycle.textContent = states[i]; }, 1600);
    }

    // ---------- Live dashboard preview (market intelligence page) ----------
    const liveFrame = $('#liveFrame');
    const liveViewport = $('#liveViewport');
    if (liveFrame && liveViewport) {
        const fit = () => liveViewport.style.setProperty('--s', liveViewport.clientWidth / 1440);
        fit();
        new ResizeObserver(fit).observe(liveViewport);

        const load = src => {
            liveViewport.classList.remove('loaded');
            liveFrame.src = src;
        };
        liveFrame.addEventListener('load', () => {
            if (liveFrame.src) setTimeout(() => liveViewport.classList.add('loaded'), 300);
        });

        // Only start loading the live site when the section is near the screen
        new IntersectionObserver((entries, obs) => {
            if (entries[0].isIntersecting) { load(liveFrame.dataset.src); obs.disconnect(); }
        }, { rootMargin: '300px' }).observe(liveViewport);

        const urlPage = $('#liveUrlPage');
        $$('.live-tab').forEach(tab => tab.addEventListener('click', () => {
            $$('.live-tab').forEach(t => t.classList.toggle('active', t === tab));
            const url = liveFrame.dataset.base + tab.dataset.page;
            liveViewport.href = url;
            if (urlPage) urlPage.textContent = tab.dataset.page;
            load(url);
        }));
    }

    // ---------- Demo screenshots: show the real image once it exists ----------
    $$('.shot-media[data-img]').forEach(box => {
        const img = new Image();
        img.alt = box.closest('.shot')?.querySelector('.shot-tag')?.textContent.trim() || 'Demo screenshot';
        img.loading = 'lazy';
        img.onload = () => {
            const fb = $('.shot-fallback', box);
            if (fb) fb.remove();
            box.prepend(img);
            img.addEventListener('click', () => {
                const m = $('#certModal'), mi = $('#certModalImg');
                if (!m || !mi) return;
                mi.src = img.src; mi.alt = img.alt;
                m.classList.add('open'); m.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
            });
        };
        img.src = box.dataset.img;
    });

    // ---------- Videos with sound: play only on click, inside the frame ----------
    $$('.sound-video').forEach(box => {
        const v = $('video', box);
        if (!v) return;
        const start = () => {
            if (box.classList.contains('started')) return;
            box.classList.add('started');
            v.muted = false;
            v.controls = true;
            v.play().catch(() => {});
        };
        box.addEventListener('click', e => { if (!box.classList.contains('started')) { e.stopPropagation(); start(); } });
        box.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); start(); } });
        // Pause when it scrolls out of view so sound never plays off-screen
        new IntersectionObserver(entries => {
            if (!entries[0].isIntersecting && !v.paused) v.pause();
        }, { threshold: 0.2 }).observe(box);
    });
})();
