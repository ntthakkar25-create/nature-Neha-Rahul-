/* =====================================================================
   Neha & Rahul — Indian Royal Wedding Invitation (14 Full Scenes)
   Scroll-linked video-style motion, Events row observer, Collage, RSVP
   ===================================================================== */

(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scroller = document.getElementById('scroller');
  const scenes = Array.from(document.querySelectorAll('.scene'));
  const navDots = Array.from(document.querySelectorAll('.nav-dot'));
  const counterEl = document.getElementById('scene-counter');
  const autoplayBtn = document.getElementById('autoplay-btn');

  let activeIndex = 0;
  let isNightScene = false;
  let autoplayTimer = null;
  let isAutoPlaying = false;

  /* -------------------------------------------------------------------
     1. Build Lush Marigold & Rose Circular Wreaths (Scene 9)
     ------------------------------------------------------------------- */
  function buildFloralWreaths() {
    const groups = document.querySelectorAll('.wreath-blooms');
    const palettes = [
      { petals: ['#F59E0B', '#F97316', '#FBBF24'], core: '#9A3412' },
      { petals: ['#C93458', '#9F1239', '#E11D48'], core: '#5B0D24' },
      { petals: ['#F472B6', '#FBCFE8', '#EC4899'], core: '#9D174D' },
      { petals: ['#E89D2C', '#FBBF24', '#D97706'], core: '#78350F' },
      { petals: ['#FFFFFF', '#FAF0E9', '#F3D5AE'], core: '#B68B46' }
    ];

    const svgNS = 'http://www.w3.org/2000/svg';
    const makeEl = (tag, attrs) => {
      const el = document.createElementNS(svgNS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      return el;
    };

    groups.forEach((group, gIdx) => {
      const total = 26;
      const cx = 160;
      const cy = 160;
      const radius = 132;

      for (let i = 0; i < total; i++) {
        const angle = (i / total) * Math.PI * 2 + gIdx * 0.2;
        const lx = cx + Math.cos(angle) * (radius + 6);
        const ly = cy + Math.sin(angle) * (radius + 6);
        const deg = (angle * 180) / Math.PI + 90;
        group.appendChild(
          makeEl('ellipse', {
            cx: lx.toFixed(1),
            cy: ly.toFixed(1),
            rx: 9,
            ry: 18,
            fill: i % 2 === 0 ? '#4D7035' : '#658A47',
            transform: `rotate(${deg.toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)})`
          })
        );
      }

      for (let i = 0; i < total; i++) {
        const angle = (i / total) * Math.PI * 2;
        const jitter = ((i * 37 + gIdx * 11) % 7) - 3;
        const r = radius + jitter * 1.4;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        const pal = palettes[(i + gIdx) % palettes.length];
        const size = pal.core === '#B68B46' ? 9 : i % 3 === 0 ? 17 : 14;

        group.appendChild(makeEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: size, fill: pal.petals[0] }));
        group.appendChild(makeEl('circle', { cx: (x - 1.5).toFixed(1), cy: (y - 1.5).toFixed(1), r: (size * 0.72).toFixed(1), fill: pal.petals[1] }));
        group.appendChild(makeEl('circle', { cx: (x + 0.8).toFixed(1), cy: (y + 0.6).toFixed(1), r: (size * 0.45).toFixed(1), fill: pal.petals[2] }));
        group.appendChild(makeEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (size * 0.22).toFixed(1), fill: pal.core }));
      }
    });
  }

  /* -------------------------------------------------------------------
     2. Active Scene Observer & Events Row Reveal Observer
     ------------------------------------------------------------------- */
  function setActiveScene(index) {
    activeIndex = Math.max(0, Math.min(scenes.length - 1, index));
    scenes.forEach((scene, i) => scene.classList.toggle('is-active', i === activeIndex));
    navDots.forEach((dot, i) => dot.classList.toggle('is-active', i === activeIndex));

    const id = scenes[activeIndex].id;
    isNightScene = id === 'scene-countdown' || id === 'scene-finale';
    document.body.classList.toggle('is-night', isNightScene);

    if (counterEl) {
      counterEl.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(scenes.length).padStart(2, '0')}`;
    }
  }

  function goToScene(indexOrId, pauseAuto = true) {
    if (pauseAuto && isAutoPlaying) stopAutoplay();
    const idx = typeof indexOrId === 'string'
      ? scenes.findIndex((s) => s.id === indexOrId)
      : Math.max(0, Math.min(scenes.length - 1, indexOrId));
    if (idx < 0 || !scenes[idx]) return;
    setActiveScene(idx);
    scroller.scrollTo({
      top: scenes[idx].offsetTop,
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  }

  // Deterministic center-line active scene tracking (immune to tall Scene 8 offset!)
  let scrollRaf = false;
  function syncActiveFromScroll() {
    scrollRaf = false;
    const probeY = scroller.scrollTop + scroller.clientHeight * 0.45;
    let chosen = 0;
    for (let i = 0; i < scenes.length; i++) {
      if (scenes[i].offsetTop <= probeY) chosen = i;
      else break;
    }
    if (chosen !== activeIndex) setActiveScene(chosen);
  }
  scroller.addEventListener('scroll', () => {
    if (!scrollRaf) {
      scrollRaf = true;
      window.requestAnimationFrame(syncActiveFromScroll);
    }
  }, { passive: true });

  // Individual event rows glide smoothly in as you scroll through Scene 8
  const rowObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('in-view');
      });
    },
    { root: scroller, threshold: 0.2 }
  );
  document.querySelectorAll('.observe-row').forEach((r) => rowObserver.observe(r));

  // On-demand Interactive Google Map toggle inside Scene 11
  const toggleLiveMapBtn = document.getElementById('toggle-live-map');
  const liveMapSlot = document.getElementById('live-map-slot');
  const mapPinBadge = document.getElementById('map-pin-badge');
  if (toggleLiveMapBtn && liveMapSlot) {
    let iframeMounted = false;
    toggleLiveMapBtn.addEventListener('click', () => {
      const showing = !liveMapSlot.hidden;
      if (!showing && !iframeMounted) {
        const frame = document.createElement('iframe');
        frame.className = 'venue-map-iframe';
        frame.title = 'Interactive Google Map showing Kino Cottage, JP Road, Mumbai';
        frame.src = 'https://maps.google.com/maps?q=Kino+Cottage,+JP+Road,+Mumbai&t=&z=15&ie=UTF8&iwloc=&output=embed';
        frame.loading = 'lazy';
        frame.referrerPolicy = 'no-referrer-when-downgrade';
        frame.allowFullscreen = true;
        liveMapSlot.appendChild(frame);
        iframeMounted = true;
      }
      liveMapSlot.hidden = showing;
      if (mapPinBadge) mapPinBadge.hidden = !showing;
      toggleLiveMapBtn.setAttribute('aria-pressed', String(!showing));
      toggleLiveMapBtn.textContent = showing ? 'Interactive Map' : 'Illustrated Map';
    });
  }

  navDots.forEach((dot) => dot.addEventListener('click', () => goToScene(dot.dataset.target)));
  document.querySelectorAll('[data-scroll-to]').forEach((btn) => btn.addEventListener('click', () => goToScene(btn.dataset.scrollTo)));

  /* -------------------------------------------------------------------
     3. Subtle Scroll-Linked Parallax Glide (Matching Reference Video)
     ------------------------------------------------------------------- */
  if (!reducedMotion) {
    const parallaxEls = Array.from(document.querySelectorAll('.parallax-layer'));
    scroller.addEventListener('scroll', () => {
      const vh = window.innerHeight || 800;
      parallaxEls.forEach((el) => {
        const rect = el.parentElement.getBoundingClientRect();
        const progress = (rect.top / vh);
        const speed = parseFloat(el.dataset.speed || '0.15');
        el.style.transform = `translateY(${(progress * -120 * speed).toFixed(1)}px)`;
      });
    }, { passive: true });
  }

  /* -------------------------------------------------------------------
     4. Auto-Play Cinema Mode (~1.4s per scene, longer hold on finale)
     ------------------------------------------------------------------- */
  function scheduleNextAutoScene() {
    if (!isAutoPlaying) return;
    const isLast = activeIndex === scenes.length - 1;
    const isEvents = scenes[activeIndex]?.id === 'scene-events';
    const delay = isLast ? 4200 : isEvents ? 2400 : 1500;
    autoplayTimer = window.setTimeout(() => {
      if (!isAutoPlaying) return;
      const next = (activeIndex + 1) % scenes.length;
      goToScene(next, false);
      scheduleNextAutoScene();
    }, delay);
  }

  function startAutoplay() {
    if (reducedMotion) return;
    isAutoPlaying = true;
    autoplayBtn.setAttribute('aria-pressed', 'true');
    autoplayBtn.querySelector('.cinema-icon').textContent = '❚❚';
    autoplayBtn.querySelector('.cinema-label').textContent = 'Pause';
    scheduleNextAutoScene();
  }

  function stopAutoplay() {
    isAutoPlaying = false;
    window.clearTimeout(autoplayTimer);
    autoplayBtn.setAttribute('aria-pressed', 'false');
    autoplayBtn.querySelector('.cinema-icon').textContent = '▶';
    autoplayBtn.querySelector('.cinema-label').textContent = 'Play Story';
  }

  if (autoplayBtn) {
    autoplayBtn.addEventListener('click', () => (isAutoPlaying ? stopAutoplay() : startAutoplay()));
  }
  scroller.addEventListener('wheel', () => { if (isAutoPlaying) stopAutoplay(); }, { passive: true });
  scroller.addEventListener('touchstart', () => { if (isAutoPlaying) stopAutoplay(); }, { passive: true });

  /* -------------------------------------------------------------------
     5. Keyboard Navigation & Polaroid Lightbox
     ------------------------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  let lastFocusedPolaroid = null;

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.src = '';
    if (lastFocusedPolaroid) lastFocusedPolaroid.focus();
  }

  document.addEventListener('keydown', (e) => {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    const isTyping = ['input', 'textarea', 'select'].includes(tag);
    if (e.key === 'Escape') { closeLightbox(); return; }
    if (isTyping || !lightbox.hidden) return;

    if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && tag !== 'button')) {
      e.preventDefault();
      goToScene(activeIndex + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      goToScene(activeIndex - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToScene(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToScene(scenes.length - 1);
    }
  });

  document.querySelectorAll('.pol').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (isAutoPlaying) stopAutoplay();
      lastFocusedPolaroid = btn;
      lightboxImg.src = btn.dataset.full;
      lightboxImg.alt = btn.dataset.caption;
      lightboxCaption.textContent = btn.dataset.caption;
      lightbox.hidden = false;
      lightboxClose.focus();
    });
  });
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  /* -------------------------------------------------------------------
     6. RSVP Interactive Pills, Chips & WhatsApp Builder (if present)
     ------------------------------------------------------------------- */
  const rsvpForm = document.getElementById('rsvp-form');
  if (rsvpForm) {
    const attendBtns = Array.from(document.querySelectorAll('.toggle-pill'));
    const eventChips = Array.from(document.querySelectorAll('.event-chip'));
    const guestCountField = document.getElementById('guest-count-field');
    const eventsField = document.getElementById('events-field');
    const nameInput = document.getElementById('guest-name');
    const nameError = document.getElementById('name-error');
    const guestCountSelect = document.getElementById('guest-count');
    const noteInput = document.getElementById('guest-note');
    const toastEl = document.getElementById('rsvp-toast');

    const WHATSAPP_NUMBER = '919876543210';
    let attendanceStatus = 'Joyfully Accept';

    attendBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        attendanceStatus = btn.dataset.attend;
        attendBtns.forEach((b) => {
          const selected = b === btn;
          b.classList.toggle('is-selected', selected);
          b.setAttribute('aria-pressed', String(selected));
        });
        const declining = attendanceStatus === 'Regretfully Decline';
        guestCountField.disabled = declining;
        guestCountSelect.disabled = declining;
        eventsField.disabled = declining;
      });
    });

    eventChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const next = !chip.classList.contains('is-selected');
        chip.classList.toggle('is-selected', next);
        chip.setAttribute('aria-pressed', String(next));
      });
    });

    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const guestName = nameInput.value.trim();
      nameError.textContent = '';
      toastEl.textContent = '';

      if (!guestName) {
        nameError.textContent = 'Please enter your name before sending your RSVP.';
        nameInput.focus();
        return;
      }

      const declining = attendanceStatus === 'Regretfully Decline';
      const guestCount = guestCountSelect.value;
      const selectedEvents = eventChips
        .filter((c) => c.classList.contains('is-selected'))
        .map((c) => c.dataset.event);
      const note = noteInput.value.trim();

      const lines = [
        'Namaste Neha & Rahul!',
        `Name: ${guestName}`,
        `RSVP: ${attendanceStatus}`
      ];
      if (!declining) {
        lines.push(`Guests: ${guestCount}`);
        lines.push(`Celebrations: ${selectedEvents.length ? selectedEvents.join(', ') : 'To be confirmed'}`);
      }
      if (note) lines.push(`Note: ${note}`);

      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
      toastEl.textContent = 'Thank you! Your RSVP message is ready in WhatsApp.';
    });
  }

  /* -------------------------------------------------------------------
     7. Live Countdown with Animated Second Tick
     ------------------------------------------------------------------- */
  const targetTimestamp = new Date('2027-02-11T20:12:00+05:30').getTime();
  const cdEls = {
    d: document.getElementById('cd-days'),
    h: document.getElementById('cd-hours'),
    m: document.getElementById('cd-minutes'),
    s: document.getElementById('cd-seconds')
  };

  function setTick(el, val) {
    const str = String(val).padStart(2, '0');
    if (el.textContent !== str) {
      el.textContent = str;
      if (!reducedMotion) {
        el.classList.remove('digit-tick');
        void el.offsetWidth;
        el.classList.add('digit-tick');
      }
    }
  }

  function updateCountdown() {
    const diff = Math.max(0, targetTimestamp - Date.now());
    setTick(cdEls.d, Math.floor(diff / 86400000));
    setTick(cdEls.h, Math.floor((diff % 86400000) / 3600000));
    setTick(cdEls.m, Math.floor((diff % 3600000) / 60000));
    setTick(cdEls.s, Math.floor((diff % 60000) / 1000));
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  /* -------------------------------------------------------------------
     8. Ambient Falling Rose/Marigold Petals & Night Gold Dust
     ------------------------------------------------------------------- */
  function startAmbientCanvas() {
    if (reducedMotion) return;
    const canvas = document.getElementById('ambient-canvas');
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    const petalColors = ['#C93458', '#E1738E', '#F3A9B4', '#E89D2C', '#F2C14E', '#FAF0E9'];
    const particles = Array.from({ length: 30 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: 4 + Math.random() * 6,
      vx: -0.35 + Math.random() * 0.7,
      vy: 0.45 + Math.random() * 0.9,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.03,
      wobble: Math.random() * Math.PI * 2,
      color: petalColors[i % petalColors.length],
      alpha: 0.35 + Math.random() * 0.45
    }));

    function draw() {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        p.wobble += 0.018;
        p.x += p.vx + Math.sin(p.wobble) * 0.48;
        p.y += isNightScene ? p.vy * 0.45 : p.vy;
        p.angle += p.spin;
        if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; }
        if (p.x > w + 20) p.x = -20;
        if (p.x < -20) p.x = w + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        if (isNightScene) {
          ctx.globalAlpha = 0.25 + Math.abs(Math.sin(p.wobble * 1.4)) * 0.65;
          ctx.fillStyle = '#F7DC98';
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.26, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.rotate(p.angle);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.85, p.size * 0.48, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
      window.requestAnimationFrame(draw);
    }
    draw();
  }

  /* -------------------------------------------------------------------
     9. Golden & Rose Fireworks (Countdown & Finale Scenes)
     ------------------------------------------------------------------- */
  function startFireworks(canvasId, maxYRatio = 0.72) {
    if (reducedMotion) return;
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = canvas.width = Math.max(1, rect.width);
      h = canvas.height = Math.max(1, rect.height);
    }
    resize();
    window.addEventListener('resize', resize);

    const colors = ['#FFE194', '#F5A65B', '#F472B6', '#FCD34D', '#FDA4AF'];
    const sparks = [];

    function burst() {
      const cx = w * (0.12 + Math.random() * 0.76);
      const cy = h * (0.14 + Math.random() * maxYRatio * 0.72);
      const color = colors[Math.floor(Math.random() * colors.length)];
      const count = 36 + Math.floor(Math.random() * 18);
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
        const speed = 1.2 + Math.random() * 2.6;
        sparks.push({ x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, decay: 0.01 + Math.random() * 0.012, color });
      }
    }

    let frame = 0;
    function loop() {
      if (canvas.parentElement.classList.contains('is-active')) {
        ctx.clearRect(0, 0, w, h);
        if (frame % 72 === 0) burst();
        frame += 1;
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.x += s.vx;
          s.y += s.vy;
          s.vy += 0.025;
          s.vx *= 0.985;
          s.life -= s.decay;
          if (s.life <= 0) { sparks.splice(i, 1); continue; }
          ctx.globalAlpha = s.life;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 1.8 + s.life * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      window.requestAnimationFrame(loop);
    }

    burst();
    loop();
  }

  buildFloralWreaths();
  setActiveScene(0);
  startAmbientCanvas();
  startFireworks('countdown-fireworks', 0.65);
  startFireworks('finale-fireworks', 0.58);
})();
