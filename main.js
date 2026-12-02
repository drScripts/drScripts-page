// Nathanael Valentino Davis — portfolio interactions. No libraries.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const projects = JSON.parse($('#projects').textContent);
  const order = Object.keys(projects);

  /* ---------- hero ring ---------- */
  const ring = $('[data-ring]');
  const sub = $('[data-hero-sub]');
  const subDefault = sub.innerHTML;
  requestAnimationFrame(() => requestAnimationFrame(() => ring.classList.add('is-set')));
  setTimeout(() => ring.classList.add('is-ready'), reduce ? 0 : 2000);

  const focusFrame = (f) => {
    $$('.frame', ring).forEach((x) => x.classList.toggle('is-on', x === f));
    ring.classList.add('is-focus');
    const p = projects[f.dataset.project];
    sub.innerHTML = `<span class="proj">${p.name}<small>${p.short}, ${p.year}</small></span>`;
  };
  const blurFrame = () => {
    ring.classList.remove('is-focus');
    $$('.frame', ring).forEach((x) => x.classList.remove('is-on'));
    sub.innerHTML = subDefault;
  };
  $$('.frame', ring).forEach((f) => {
    f.addEventListener('pointerenter', () => focusFrame(f));
    f.addEventListener('focus', () => focusFrame(f));
    f.addEventListener('pointerleave', blurFrame);
    f.addEventListener('blur', blurFrame);
    f.addEventListener('click', (e) => { e.preventDefault(); openSheet(f.dataset.project, 0); });
  });

  // the ring leans away from the pointer
  const hero = $('.hero');
  const sigil = $('[data-sigil]');
  if (fine && !reduce) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      ring.style.setProperty('--lx', `${x * -28}px`);
      sigil.style.setProperty('--lx', `${x * 16}px`); sigil.style.setProperty('--ly', `${y * 12}px`);
      ring.style.setProperty('--ly', `${y * -20}px`);
    });
    hero.addEventListener('pointerleave', () => { ring.style.setProperty('--lx', '0px'); ring.style.setProperty('--ly', '0px'); });
    const frames = $$('.frame', ring);
    let lit = 0, px = 0, py = 0;
    hero.addEventListener('pointermove', (e) => {
      px = e.clientX; py = e.clientY;
      if (lit) return;
      lit = requestAnimationFrame(() => {
        lit = 0;
        frames.forEach((f) => {
          const r = f.getBoundingClientRect();
          const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
          f.style.setProperty('--lit', Math.max(0, 1 - d / 280).toFixed(2));
        });
      });
    });
    hero.addEventListener('pointerleave', () => frames.forEach((f) => f.style.setProperty('--lit', 0)));
  }
  // scrolling out of the hero turns the ring and opens it wider
  const core = $('.hero__core');
  const spin = () => {
    if (reduce) return;
    const p = Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
    ring.style.setProperty('--grow', 1 + p * 0.6);
    sigil.style.setProperty('--grow', 1 + p * 0.25);
    core.style.transform = `translate3d(0, ${p * 120}px, 0)`;
    core.style.opacity = Math.max(0, 1 - p * 1.2);
  };

  /* ---------- bar: theme by section, hide on scroll down ---------- */
  const bar = $('[data-bar]');
  const themed = $$('[data-theme]');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    bar.classList.toggle('is-solid', y > 40);
    bar.classList.toggle('is-hidden', y > lastY && y > 400 && !document.activeElement?.closest('.bar'));
    lastY = y;
    const probe = 32;
    const sec = themed.find((s) => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom > probe; });
    const t = sec ? sec.dataset.theme : 'dark';
    ['light', 'blue', 'acid', 'coral'].forEach((n) => bar.classList.toggle(`on-${n}`, t === n));
  };

  /* ---------- strips drift with the scroll ---------- */
  const strips = $$('.strip');
  const drift = () => {
    if (reduce || innerWidth <= 720) return;
    const vh = innerHeight;
    strips.forEach((s, i) => {
      if (s.classList.contains('is-gone')) return;
      const r = s.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      const track = s.firstElementChild;
      const over = Math.max(0, track.scrollWidth - s.clientWidth);
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      const auto = i % 2 ? over * (1 - p) : over * p;
      const shift = Math.min(over, Math.max(0, auto + (s._drag || 0)));
      s._drag = shift - auto;
      track.style.transform = `translate3d(${-shift}px,0,0)`;
    });
  };

  /* ---------- about: words take ink as you read ---------- */
  const para = $('[data-ink]');
  let words = [];
  if (para && !reduce) {
    para.innerHTML = para.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
    para.setAttribute('data-ink-ready', '');
    words = $$('.w', para);
  }
  const ink = () => {
    if (!words.length) return;
    const r = para.getBoundingClientRect();
    const vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  };

  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); drift(); ink(); spin(); ticking = false; });
  }, { passive: true });
  addEventListener('resize', () => { drift(); ink(); });
  onScroll(); drift(); ink(); spin();

  /* ---------- entrances ---------- */
  $$('[data-reveal]').forEach((el) => [...el.children].forEach((c, i) => c.style.setProperty('--k', i)));
  $$('.foot .tile').forEach((t, i) => t.style.setProperty('--k', i));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
  $$('[data-reveal], .exp__peek').forEach((el) => io.observe(el));

  /* ---------- work filters ---------- */
  $$('[data-filter]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-filter]').forEach((x) => x.classList.toggle('is-on', x === b));
    const g = b.dataset.filter;
    strips.forEach((s, i) => {
      const show = g === 'all' || s.dataset.group === g;
      s.classList.toggle('is-gone', !show);
      if (show && !reduce) {
        s.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
          { duration: 600, delay: i * 40, easing: 'cubic-bezier(0.16,1,0.3,1)', fill: 'backwards' });
      }
    });
    drift();
  }));

  /* ---------- project sheet ---------- */
  const dlg = $('[data-sheet-dialog]');
  let current = null;
  const fill = (id, start = 0) => {
    const p = projects[id];
    current = id;
    $('[data-s-title]', dlg).textContent = p.name;
    $('[data-s-desc]', dlg).textContent = p.desc;
    $('[data-s-year]', dlg).textContent = `${p.short}, ${p.year}`;
    $('[data-s-tech]', dlg).innerHTML = p.tech.map((t) => `<li>${t}</li>`).join('');
    $('[data-s-links]', dlg).innerHTML = p.links.map(([l, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${l}</a></li>`).join('');
    const gal = $('[data-s-gallery]', dlg);
    gal.innerHTML = p.imgs.map((im, i) => `<img src="${im.src}" width="${im.w}" height="${im.h}" alt="${p.name} screen ${i + 1}">`).join('');
    requestAnimationFrame(() => { const t = gal.children[start]; gal.scrollLeft = t ? t.offsetLeft - gal.offsetLeft - 20 : 0; });
    dlg.classList.remove('is-swap'); void dlg.offsetWidth; dlg.classList.add('is-swap');
  };
  function openSheet(id, start) {
    fill(id, start);
    if (!dlg.open) dlg.showModal();
  }
  const step = (d) => fill(order[(order.indexOf(current) + d + order.length) % order.length]);
  $('[data-s-prev]', dlg).addEventListener('click', () => step(-1));
  $('[data-s-next]', dlg).addEventListener('click', () => step(1));
  $('[data-s-close]', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  $$('.shot, .strip__name').forEach((b) => b.addEventListener('click', () => openSheet(b.dataset.project, +(b.dataset.index || 0))));

  /* ---------- cursor label over screens ---------- */
  const cur = $('[data-cursor]');
  if (fine && !reduce) {
    let cx = -200, cy = -200, tx = -200, ty = -200;
    addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; });
    const loop = () => {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
    $$('.shot').forEach((s) => {
      s.addEventListener('pointerenter', () => cur.classList.add('is-on'));
      s.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
    });
  }

  /* ---------- experience: peek picture follows the row ---------- */
  const peek = $('[data-peek]');
  const peekCap = $('[data-peek-cap]');
  let peekT;
  $$('.group li').forEach((li) => li.addEventListener('pointerenter', () => {
    const src = li.dataset.preview;
    const cap = li.querySelector('span').textContent;
    if (peek.getAttribute('src') === src) { peekCap.textContent = cap; return; }
    peek.classList.add('is-swap');
    clearTimeout(peekT);
    peekT = setTimeout(() => {
      peek.src = src;
      peekCap.textContent = cap;
      peek.onload = () => peek.classList.remove('is-swap');
    }, 200);
  }));

  /* ---------- live demo: a WhatsApp turn, replayed ---------- */
  const S = {
    reschedule: {
      name: 'HomeMaster', total: '1.84',
      chat: [
        ['in', 'Hi, can we move Friday’s clean to Saturday morning?'],
        ['out', 'Sure. Saturday 7 Dec at 9:00 works for your cleaner, Ana. Shall I move it?'],
        ['in', 'Yes please'],
        ['out', 'Done. Your clean is now Saturday 7 Dec, 9:00. I’ll remind you the night before.'],
      ],
      steps: [
        ['Read the message', 'intent: reschedule'],
        ['Find the booking', 'Fri 6 Dec, 9:00, 3h'],
        ['Check the cleaner’s day', 'Sat 9:00 is free'],
        ['Feature flag', 'reschedule on'],
        ['Write the reply from these facts', 'sent'],
      ],
    },
    sick: {
      name: 'HomeMaster for cleaners', total: '2.31',
      chat: [
        ['in', 'Sorry, I’m sick. I can’t make tomorrow’s 9am job.'],
        ['out', 'Get well soon, Siti. I’ve found cover for tomorrow at 9:00, so you don’t need to do anything.'],
        ['in', 'Thank you'],
        ['out', 'Rest well. Tell me when you’re ready for jobs again.'],
      ],
      steps: [
        ['Read the message', 'intent: sick leave'],
        ['Find her jobs tomorrow', '1 job, 9:00'],
        ['Find cover nearby', '2 cleaners free'],
        ['Reassign and tell the customer', 'done'],
        ['Write the reply from these facts', 'sent'],
      ],
    },
    complaint: {
      name: 'HomeMaster', total: '1.97',
      chat: [
        ['in', 'The bathroom wasn’t cleaned properly today.'],
        ['out', 'I’m sorry about that. We can send someone back for a free re-clean: tomorrow 14:00 or Thursday 10:00?'],
        ['in', 'Tomorrow is good'],
        ['out', 'Booked: re-clean tomorrow at 14:00, bathroom first. No charge.'],
      ],
      steps: [
        ['Read the message', 'intent: complaint'],
        ['Find today’s visit', 'done 13:00, 3h'],
        ['Check re-clean rule', 'within 48h, eligible'],
        ['Offer free slots', '2 options'],
        ['Write the reply from these facts', 'sent'],
      ],
    },
  };
  const log = $('[data-log]');
  const stepsEl = $('[data-steps]');
  const total = $('[data-total]');
  const chatName = $('[data-chat-name]');
  const status = $('[data-chat-status]');
  let run = 0;
  let scenario = 'reschedule';
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const addMsg = (dir, text) => {
    const li = document.createElement('li');
    li.className = `msg msg--${dir} is-new`;
    li.textContent = text;
    log.append(li);
    while (log.children.length > 6) log.firstElementChild.remove();
    return li;
  };
  const typing = () => {
    const li = document.createElement('li');
    li.className = 'msg msg--out msg--typing is-new';
    li.innerHTML = '<i></i><i></i><i></i>';
    li.setAttribute('aria-label', 'typing');
    log.append(li);
    return li;
  };
  async function play(key) {
    const id = ++run;
    const s = S[key];
    chatName.textContent = s.name;
    log.innerHTML = '';
    stepsEl.innerHTML = s.steps.map(([a, b]) => `<li class="is-wait"><span>${a}</span><b>${b}</b></li>`).join('');
    const items = [...stepsEl.children];
    total.textContent = '0.00';
    for (let t = 0; t < s.chat.length; t += 2) {
      await wait(400); if (id !== run) return;
      addMsg('in', s.chat[t][1]);
      await wait(300); if (id !== run) return;
      status.textContent = 'typing…';
      const ty = typing();
      if (t === 0) {
        const goal = parseFloat(s.total);
        for (let i = 0; i < items.length; i++) {
          items.forEach((x, j) => x.classList.toggle('is-run', j === i));
          items[i].classList.remove('is-wait');
          total.textContent = (goal * (i + 1) / items.length).toFixed(2);
          await wait(520); if (id !== run) return;
        }
        items.forEach((x) => x.classList.remove('is-run'));
      } else {
        await wait(1100); if (id !== run) return;
      }
      ty.remove();
      status.textContent = 'online';
      addMsg('out', s.chat[t + 1][1]);
    }
  }
  $$('[data-scenario]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-scenario]').forEach((x) => x.classList.toggle('is-on', x === b));
    scenario = b.dataset.scenario;
    play(scenario);
  }));
  $('[data-replay]').addEventListener('click', () => play(scenario));
  // first play when the demo comes into view
  const demoIo = new IntersectionObserver(([en]) => {
    if (en.isIntersecting) { play(scenario); demoIo.disconnect(); }
  }, { threshold: 0.35 });
  demoIo.observe($('[data-demo]'));

  /* ---------- contact: compose the email ---------- */
  const form = $('[data-mail]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const topic = form.elements.topic.value.trim();
    const subject = encodeURIComponent(`${topic} — from ${name}`);
    const body = encodeURIComponent(`Hi Nathanael,\n\n${topic}\n\n— ${name}`);
    location.href = `mailto:nathanael.vd@gmail.com?subject=${subject}&body=${body}`;
  });

  /* ---------- footer: Bandung time and the wordmark ---------- */
  const clock = $('[data-clock]');
  const tick = () => {
    clock.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date());
  };
  tick(); setInterval(tick, 1000);
  const wm = $('[data-wordmark]');
  wm.innerHTML = [...wm.textContent].map((c, i) => `<span style="--k:${i}">${c}</span>`).join('');

  /* ---------- strips: grab and drag sideways ---------- */
  if (fine && !reduce) {
    strips.forEach((s) => {
      const track = s.firstElementChild;
      let startX = 0, base = 0, down = false, moved = false;
      track.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || innerWidth <= 720) return;
        down = true; moved = false; startX = e.clientX; base = s._drag || 0;
      });
      addEventListener('pointermove', (e) => {
        if (!down) return;
        const dx = e.clientX - startX;
        if (!moved && Math.abs(dx) > 6) { moved = true; s.classList.add('is-drag'); cur.classList.add('is-drag'); }
        if (moved) { s._drag = base - dx; drift(); }
      });
      addEventListener('pointerup', () => {
        if (!down) return;
        down = false; s.classList.remove('is-drag'); cur.classList.remove('is-drag');
        if (moved) setTimeout(() => { moved = false; }, 0);
      });
      track.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true);
      track.addEventListener('dragstart', (e) => e.preventDefault());
    });
  }

  /* ---------- magnetic actions ---------- */
  if (fine && !reduce) {
    $$('[data-magnet]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.translate = `${x * 0.25}px ${y * 0.35}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }

  /* ---------- footer wordmark: letters lift towards the pointer ---------- */
  const nameTile = $('.tile--name');
  if (fine && !reduce) {
    const letters = $$('span', wm);
    nameTile.addEventListener('pointermove', (e) => {
      if (!nameTile.classList.contains('is-in')) return;
      letters.forEach((l) => {
        const r = l.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        const lift = Math.max(0, 1 - d / 220);
        l.style.transitionDelay = '0ms';
        l.style.transitionDuration = '350ms';
        l.style.transform = `translateY(${-lift * 22}%)`;
      });
    });
    nameTile.addEventListener('pointerleave', () => letters.forEach((l) => { l.style.transform = ''; }));
  }

  /* ---------- contact: the heading greets whoever is typing ---------- */
  const ct = $('#contact-title');
  const ctBase = ct.textContent;
  form.elements.name.addEventListener('input', (e) => {
    const n = e.target.value.trim().split(/\s+/)[0].slice(0, 12);
    ct.textContent = n ? `${ctBase}, ${n}` : ctBase;
  });

  /* ---------- callsign: Dr. becomes dr, and the prescription is a script ---------- */
  const word = $('.call__word');
  const callEl = $('[data-call]');
  const rx = $('[data-rx]');
  const rxCode = $('[data-rx-code]');
  const rxText = rxCode.textContent;
  rx.querySelector('pre').style.minHeight = `${rxCode.offsetHeight}px`;
  const esc = (s) => s.replace(/[&<]/g, (m) => (m === '&' ? '&amp;' : '&lt;'));
  const paint = (s) => { callEl.innerHTML = s.startsWith('dr') ? `<span class="dr">dr</span>${esc(s.slice(2))}` : esc(s); };
  let callRun = 0;
  async function typeCallsign() {
    const id = ++callRun;
    const nap = (ms) => new Promise((r) => setTimeout(r, ms));
    if (reduce) { paint('drScripts'); return; }
    word.classList.add('is-typing');
    const seq = [];
    'Dr.'.split('').forEach((_, i) => seq.push(['Dr.'.slice(0, i + 1), 130]));
    seq.push(['Dr.', 900]);
    seq.push(['Dr', 140]); seq.push(['D', 140]); seq.push(['', 260]);
    'drScripts'.split('').forEach((_, i) => seq.push(['drScripts'.slice(0, i + 1), i < 2 ? 160 : 95]));
    for (const [s, ms] of seq) { if (id !== callRun) return; paint(s || '​'); await nap(ms); }
    await nap(1400);
    if (id === callRun) word.classList.remove('is-typing');
  }
  let rxRun = 0;
  async function typeRx() {
    const id = ++rxRun;
    if (reduce) { rxCode.textContent = rxText; return; }
    rxCode.textContent = '';
    for (const ch of rxText) {
      if (id !== rxRun) return;
      rxCode.textContent += ch;
      await new Promise((r) => setTimeout(r, ch === '\n' ? 140 : 14 + Math.random() * 22));
    }
  }
  const startCall = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    startCall.disconnect();
    typeCallsign();
    setTimeout(typeRx, reduce ? 0 : 1500);
  }, { threshold: 0.4 });
  startCall.observe(word);
  $('[data-rx-again]').addEventListener('click', () => { typeCallsign(); typeRx(); });
})();
