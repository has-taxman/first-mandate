(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // Header gains a border once the page scrolls
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile navigation
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  const setNav = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setNav(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setNav(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 1100px)').addEventListener('change', (e) => {
    if (e.matches) setNav(false);
  });

  // Deal tombstone: engraves the visitor's name and goal
  const goals = {
    spring: { verb: 'has secured a place on a', role: 'Spring Insight Week', season: 'Spring' },
    summer: { verb: 'has accepted an offer for a', role: 'Summer Analyst Internship', season: 'Summer' },
    offcycle: { verb: 'has accepted an offer for an', role: 'Off-cycle Internship', season: 'Autumn' },
    graduate: { verb: 'has accepted an offer as a', role: 'Graduate Analyst', season: 'September' },
    lateral: { verb: 'has completed a lateral move into', role: 'M&A Advisory', season: 'January' },
  };
  const nameInput = document.getElementById('ts-name');
  const goalSelect = document.getElementById('ts-goal');
  const out = {};
  document.querySelectorAll('[data-ts]').forEach((el) => { out[el.dataset.ts] = el; });
  const dealYear = new Date().getFullYear() + 1;

  const renderTombstone = () => {
    const goal = goals[goalSelect.value] || goals.summer;
    out.name.textContent = nameInput.value.trim() || 'Your name';
    out.verb.textContent = goal.verb;
    out.role.textContent = goal.role;
    out.date.textContent = `${goal.season} ${dealYear}`;
  };
  if (nameInput && goalSelect) {
    nameInput.addEventListener('input', renderTombstone);
    goalSelect.addEventListener('change', renderTombstone);
    renderTombstone();
  }

  // Tilt the lucite block towards the pointer
  const stage = document.querySelector('.stage');
  const stone = document.getElementById('tombstone');
  if (stage && stone && !reduceMotion.matches && window.matchMedia('(hover: hover)').matches) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      stone.style.setProperty('--ry', `${(x * 16 - 4).toFixed(2)}deg`);
      stone.style.setProperty('--rx', `${(-y * 10 + 2).toFixed(2)}deg`);
    });
    stage.addEventListener('pointerleave', () => {
      stone.style.removeProperty('--ry');
      stone.style.removeProperty('--rx');
    });
  }

  // Hero footage: frames from 5s onwards, scrubbed by scroll position.
  // Reduced motion and data-saver keep the static first frame from CSS.
  const hero = document.querySelector('.hero');
  const canvas = document.querySelector('.hero__canvas');
  const saveData = navigator.connection && navigator.connection.saveData;
  if (canvas && !reduceMotion.matches && !saveData) {
    const count = Number(canvas.dataset.frames);
    const useSmall = window.innerWidth * (window.devicePixelRatio || 1) < 1100;
    const prefix = `${canvas.dataset.path}${useSmall ? 'frame-sm' : 'frame'}-`;
    const frames = new Array(count);
    const ctx = canvas.getContext('2d');
    let drawn = -1;
    let ticking = false;

    const sizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      drawn = -1;
    };

    // Draw like object-fit: cover
    const drawFrame = (img) => {
      const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    };

    const nearestLoaded = (i) => {
      for (let d = 0; d < count; d += 1) {
        if (frames[i - d]) return i - d;
        if (frames[i + d]) return i + d;
      }
      return -1;
    };

    // Sunset timelapse finishes as the hero's bottom edge reaches the top third of the screen
    const render = () => {
      ticking = false;
      const end = Math.max(hero.offsetTop + hero.offsetHeight - window.innerHeight / 3, 1);
      const progress = Math.min(Math.max(window.scrollY / end, 0), 1);
      const i = nearestLoaded(Math.round(progress * (count - 1)));
      if (i !== -1 && i !== drawn) {
        drawFrame(frames[i]);
        drawn = i;
      }
    };
    const requestRender = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(render);
      }
    };

    const loadFrame = (i) => new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        frames[i] = img;
        requestRender();
        resolve();
      };
      img.onerror = resolve;
      img.src = `${prefix}${String(i).padStart(3, '0')}.webp?v=${canvas.dataset.version}`;
    });

    const loadRest = async () => {
      let next = 1;
      const worker = async () => {
        while (next < count) {
          const i = next;
          next += 1;
          await loadFrame(i);
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);
    };

    sizeCanvas();
    loadFrame(0).then(() => {
      canvas.classList.add('is-ready');
      if (document.readyState === 'complete') loadRest();
      else window.addEventListener('load', loadRest, { once: true });
    });
    window.addEventListener('scroll', requestRender, { passive: true });
    window.addEventListener('resize', () => {
      sizeCanvas();
      requestRender();
    });
  }

  // Scorecard rings fill when they scroll into view
  const rings = document.querySelectorAll('[data-score]');
  rings.forEach((ring) => {
    const pct = (parseFloat(ring.dataset.score) / 5) * 100;
    ring.style.setProperty('--target', (100 - pct).toFixed(1));
  });
  const fillRing = (ring) => ring.classList.add('is-filled');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    rings.forEach(fillRing);
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          fillRing(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    rings.forEach((ring) => io.observe(ring));
  }

  // Package buttons preselect the package in the enquiry form
  const packageSelect = document.getElementById('f-package');
  if (packageSelect) {
    document.querySelectorAll('[data-package]').forEach((btn) => {
      btn.addEventListener('click', () => { packageSelect.value = btn.dataset.package; });
    });
  }

  // Coach directory: filter cards by recruiting stage
  const filterGroup = document.querySelector('[data-coach-filter]');
  if (filterGroup) {
    const cards = document.querySelectorAll('[data-stages]');
    const count = document.getElementById('coach-count');
    const empty = document.getElementById('coach-empty');
    filterGroup.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-stage]');
      if (!chip) return;
      filterGroup.querySelectorAll('[data-stage]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      let shown = 0;
      cards.forEach((card) => {
        const match = chip.dataset.stage === 'all' || card.dataset.stages.split(' ').includes(chip.dataset.stage);
        card.hidden = !match;
        if (match) shown += 1;
      });
      count.textContent = `${shown} ${shown === 1 ? 'coach' : 'coaches'}`;
      empty.hidden = shown > 0;
    });
  }

  // Forms: validate, then post to Formspree
  const emailCheck = (v) => {
    if (!v.trim()) return 'Enter your email address.';
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter an email address in the format name@example.com.';
  };
  const required = (message) => (v) => ((typeof v === 'string' ? v.trim() : v) ? '' : message);
  const formConfigs = {
    'enquiry-form': {
      validators: {
        name: required('Enter your full name.'),
        email: emailCheck,
        stage: required('Choose where you are now.'),
        message: (v) => (v.trim().length >= 10 ? '' : 'Tell us what you are aiming for, in at least 10 characters.'),
      },
      button: 'Send enquiry',
      sent: "Enquiry sent. We'll reply by email to arrange your intro call.",
      failed: "Your enquiry wasn't sent. Check your connection and try again.",
    },
    'coach-form': {
      validators: {
        name: required('Enter your full name.'),
        email: emailCheck,
        linkedin: (v) => (/linkedin\.com\/\S+/i.test(v.trim()) ? '' : 'Enter your LinkedIn profile link, for example linkedin.com/in/your-name.'),
        firm: required('Enter your current or most recent firm.'),
        title: required('Choose your title.'),
        team: required('Choose your team.'),
        years: required('Choose how many years you have worked in banking.'),
        employer_approval: required("Confirm you will get your employer's approval before taking paid sessions."),
        standards: required('Confirm you agree to the coach standards.'),
      },
      button: 'Send application',
      sent: 'Application sent. Alamgir will reply by email to arrange a call.',
      failed: "Your application wasn't sent. Check your connection and try again.",
    },
  };

  Object.entries(formConfigs).forEach(([id, config]) => {
    const form = document.getElementById(id);
    if (!form) return;
    const { validators } = config;
    const status = form.querySelector('.form-status');
    const submitBtn = form.querySelector('[type="submit"]');

    const setStatus = (type, text) => {
      status.className = `form-status is-${type}`;
      status.textContent = text;
    };

    const validateField = (field) => {
      const message = validators[field.name](field.type === 'checkbox' ? field.checked : field.value);
      const wrap = field.closest('.field');
      wrap.classList.toggle('has-error', Boolean(message));
      field.setAttribute('aria-invalid', message ? 'true' : 'false');
      wrap.querySelector('.field__error').textContent = message;
      return !message;
    };

    Object.keys(validators).forEach((name) => {
      const field = form.elements[name];
      const hasError = () => field.closest('.field').classList.contains('has-error');
      const recheck = () => { if (hasError()) validateField(field); };
      field.addEventListener('input', recheck);
      field.addEventListener('change', recheck);
      if (field.type !== 'checkbox') {
        field.addEventListener('blur', () => { if (field.value || hasError()) validateField(field); });
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const invalid = Object.keys(validators).map((n) => form.elements[n]).filter((f) => !validateField(f));
      if (invalid.length) {
        setStatus('error', invalid.length === 1 ? 'Fix the highlighted field, then send again.' : `Fix the ${invalid.length} highlighted fields, then send again.`);
        invalid[0].focus();
        return;
      }
      if (form.action.includes('YOUR_FORM_ID')) {
        setStatus('error', "This form isn't connected yet. Add a Formspree form ID to the form's action to receive submissions.");
        return;
      }

      // Ticked boxes that share a name arrive as one comma-separated answer
      const data = new FormData(form);
      const body = new FormData();
      new Set(data.keys()).forEach((key) => body.append(key, data.getAll(key).join(', ')));

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body,
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        form.reset();
        setStatus('success', config.sent);
      } catch {
        setStatus('error', config.failed);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = config.button;
      }
    });
  });
})();
