/* Menaka Perera — a personal portfolio. No framework or runtime dependencies. */
(() => {
  'use strict';
  const $ = (query, parent = document) => parent.querySelector(query);
  const $$ = (query, parent = document) => [...parent.querySelectorAll(query)];
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const readPreference = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const savePreference = (key, value) => { try { localStorage.setItem(key, value); } catch { /* Storage is optional. */ } };

  const projects = [
    ...PROJECTS.map((project, id) => ({ ...project, id, displayTitle: PROJECT_PRESENTATION[id][0], description: PROJECT_PRESENTATION[id][1], kind: project.type === 'youtube' ? 'video' : 'design', slug: slug(project.title) })),
    ...DIGITAL_PROJECTS.map((project, index) => ({ ...project, id: PROJECTS.length + index, displayTitle: project.title, kind: 'digital', slug: slug(project.title) }))
  ];
  // Every original record remains in js/data.js, including all media URLs.
  const optimized = (project, width = 800) => `assets/images/optimized/${project.thumbnail.split('/').pop().replace(/\.[^.]+$/, '')}-${width}.webp`;
  const imageMarkup = (project, eager = false) => `<img src="${optimized(project)}" srcset="${optimized(project, 480)} 480w, ${optimized(project, 800)} 800w, ${optimized(project, 1280)} 1280w" sizes="(max-width: 760px) 45vw, 30vw" alt="${esc(project.title)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" width="800" height="${project.kind === 'video' ? 450 : 960}" data-original="${esc(project.thumbnail)}">`;
  const digitalMarkup = project => `<div class="digital-cover digital-${project.style}" aria-hidden="true"><span class="digital-eyebrow">${project.eyebrow}</span><span class="digital-title">${esc(project.displayTitle)}</span><span class="digital-decoration">${project.decoration}</span><span class="digital-bottom">${project.tagline}<span>↗</span></span></div>`;

  const grid = $('#portfolioGrid');
  const search = $('#project-search');
  let currentFilter = 'all';
  let filteredProjects = [];
  let listView = false;
  let revealObserver;
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)');
  let reduced = motionPreference.matches || readPreference('menopixels-reduce-motion') === 'true';

  function renderCollection() {
    const term = search.value.trim().toLowerCase();
    filteredProjects = PROJECT_ORDER.map(id => projects[id]).filter(project =>
      (currentFilter === 'all' || project.kind === currentFilter) &&
      `${project.title} ${project.displayTitle} ${project.category} ${project.description} ${(project.tags || []).join(' ')}`.toLowerCase().includes(term)
    );
    grid.innerHTML = filteredProjects.map((project, index) => `<article class="project-card" data-kind="${project.kind}" style="transition-delay:${Math.min(index % 3, 2) * 55}ms"><button class="project-cover" data-project="${project.id}" aria-label="${project.kind === 'video' ? 'Play' : 'View'} ${esc(project.displayTitle)}">${project.kind === 'digital' ? digitalMarkup(project) : imageMarkup(project)}<span class="card-number">${String(project.id + 1).padStart(2, '0')}</span><span class="card-action ${project.kind === 'video' ? 'play-action' : ''}" aria-hidden="true">${project.kind === 'video' ? '▶' : '↗'}</span></button><div class="card-info"><div><h3><button class="card-title" data-project="${project.id}">${esc(project.displayTitle)}</button></h3><p>${esc(project.category)}</p>${project.kind === 'digital' ? `<a class="card-live-link" href="${project.media}" target="_blank" rel="noopener noreferrer">${project.demo ? 'VISIT CONCEPT' : 'VISIT PROJECT'} ↗</a>` : ''}</div><span>${project.kind === 'video' ? 'FILM' : project.kind === 'digital' ? 'WEB' : 'STILL'}</span></div></article>`).join('');
    $('#empty-state').hidden = filteredProjects.length > 0;
    $('#archive-count').textContent = `${String(filteredProjects.length).padStart(2, '0')} / ${projects.length} PROJECTS`;
    $('#result-status').textContent = `${filteredProjects.length} ${filteredProjects.length === 1 ? 'project' : 'projects'}${term ? ` matching “${search.value.trim()}”` : ''}`;
    if (revealObserver) $$('.project-card', grid).forEach(card => revealObserver.observe(card));
    else $$('.project-card', grid).forEach(card => card.classList.add('is-revealed'));
    requestMeasure();
  }

  $$('.filters button').forEach(button => button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    $$('.filters button').forEach(filter => {
      const active = filter === button;
      filter.classList.toggle('is-active', active);
      filter.setAttribute('aria-pressed', String(active));
    });
    renderCollection();
  }));
  search.addEventListener('input', renderCollection);
  $('#reset-search').addEventListener('click', () => {
    search.value = '';
    $('.filters button[data-filter="all"]').click();
    search.focus();
  });
  $('#view-toggle').addEventListener('click', event => {
    listView = !listView;
    grid.classList.toggle('is-list', listView);
    event.currentTarget.setAttribute('aria-pressed', String(listView));
    event.currentTarget.setAttribute('aria-label', `Switch to ${listView ? 'grid' : 'list'} view`);
    $('span:last-child', event.currentTarget).textContent = listView ? 'Gallery view' : 'Index view';
    requestMeasure();
  });

  const dialog = $('#project-dialog');
  let activeProjectId = 0;
  let lastTrigger = null;
  let previousHash = '';
  let pushedProject = false;
  let dialogClosePending = false;
  let playerTimeout;

  function youtubeId(url) {
    try {
      const parsed = new URL(url);
      const id = parsed.hostname === 'youtu.be' ? parsed.pathname.slice(1) : parsed.pathname.startsWith('/shorts/') ? parsed.pathname.split('/')[2] : parsed.searchParams.get('v');
      return /^[a-zA-Z0-9_-]{11}$/.test(id || '') ? id : null;
    } catch { return null; }
  }
  function renderProject(id) {
    clearTimeout(playerTimeout);
    const project = projects[id];
    if (!project) return;
    activeProjectId = id;
    let media;
    if (project.type === 'youtube') {
      media = `<div class="dialog-media dialog-video poster"><img src="${optimized(project, 1280)}" alt="${esc(project.title)}" data-original="${esc(project.thumbnail)}"><button class="load-video" aria-label="Play ${esc(project.displayTitle)}"><span aria-hidden="true">▶</span>PLAY FILM</button></div>`;
    } else if (project.kind === 'digital') {
      media = `<div class="dialog-media dialog-digital">${digitalMarkup(project)}</div>`;
    } else {
      media = `<div class="dialog-media"><img src="${esc(project.media)}" alt="${esc(project.title)}"></div>`;
    }
    $('#dialog-category').textContent = `${String(id + 1).padStart(2, '0')} / ${project.category.toUpperCase()}`;
    $('#dialog-content').innerHTML = `${media}<h2 id="dialog-title">${esc(project.displayTitle)}</h2><p class="dialog-description">${esc(project.description)}</p>${project.tags ? `<div class="dialog-tags">${project.tags.map(tag => `<span>${esc(tag)}</span>`).join('')}</div>` : ''}<div class="dialog-links"><a href="${esc(project.media)}" target="_blank" rel="noopener noreferrer">${project.kind === 'video' ? 'Watch on YouTube' : project.kind === 'digital' ? (project.demo ? 'Visit live concept' : 'Visit project') : 'View original artwork'} <span>↗</span></a>${project.github ? `<a href="${project.github}" target="_blank" rel="noopener noreferrer">View source <span>↗</span></a>` : ''}</div>${project.kind === 'digital' ? '<p class="dialog-note">Cover artwork is an editorial title treatment. Visit the project to explore the actual interface.</p>' : ''}`;
    const sequence = filteredProjects.some(item => item.id === id) ? filteredProjects : projects;
    $('#dialog-counter').textContent = `${String(sequence.findIndex(item => item.id === id) + 1).padStart(2, '0')} / ${String(sequence.length).padStart(2, '0')}`;
    $('#previous-project').disabled = sequence.length < 2;
    $('#next-project').disabled = sequence.length < 2;
    const playButton = $('.load-video', dialog);
    if (playButton) playButton.addEventListener('click', () => {
      const videoId = youtubeId(project.media);
      if (!videoId) return;
      const mediaElement = $('.dialog-video', dialog);
      mediaElement.classList.remove('poster');
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
      iframe.title = project.title;
      iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      const status = document.createElement('div');
      status.className = 'player-status';
      status.setAttribute('role', 'status');
      status.textContent = 'Opening film…';
      const poster = $('img', mediaElement);
      if (poster) { poster.className = 'player-poster'; poster.style.opacity = '.4'; }
      playButton.remove();
      mediaElement.append(iframe, status);
      let loaded = false;
      iframe.addEventListener('load', () => {
        loaded = true;
        clearTimeout(playerTimeout);
        status.remove();
        poster?.remove();
      }, { once: true });
      playerTimeout = setTimeout(() => {
        if (loaded || activeProjectId !== id || !dialog.open) return;
        iframe.remove();
        status.remove();
        mediaElement.classList.add('poster');
        const fallback = document.createElement('a');
        fallback.className = 'load-video';
        fallback.href = project.media;
        fallback.target = '_blank';
        fallback.rel = 'noopener noreferrer';
        fallback.innerHTML = '<span aria-hidden="true">↗</span>WATCH ON YOUTUBE';
        mediaElement.append(fallback);
      }, 9000);
    });
    dialog.scrollTop = 0;
  }
  function showProject(id, trigger, updateHistory = true) {
    if (!projects[id]) return;
    if (!dialog.open) {
      previousHash = location.hash;
      lastTrigger = trigger || document.activeElement;
    }
    renderProject(id);
    if (!dialog.open) {
      dialog.showModal();
      document.body.classList.add('dialog-open');
      $('.dialog-close').focus({ preventScroll: true });
    }
    if (updateHistory) {
      const hash = `#project=${projects[id].slug}`;
      if (!pushedProject) {
        history.pushState({ portfolioProject: true }, '', hash);
        pushedProject = true;
      } else history.replaceState({ portfolioProject: true }, '', hash);
    }
    $('.cursor-label').classList.remove('is-visible');
  }
  function finishClose() {
    clearTimeout(playerTimeout);
    if (dialog.open) dialog.close();
    document.body.classList.remove('dialog-open');
    $('#dialog-content').replaceChildren();
    if (lastTrigger?.isConnected && typeof lastTrigger.focus === 'function') lastTrigger.focus({ preventScroll: true });
    dialogClosePending = false;
  }
  function closeProject() {
    if (pushedProject) {
      pushedProject = false;
      dialogClosePending = true;
      history.back();
      finishClose();
    } else {
      if (location.hash.startsWith('#project=')) history.replaceState(null, '', `${location.pathname}${location.search}${previousHash.startsWith('#project=') ? '#archive' : previousHash}`);
      finishClose();
    }
  }
  function navigateProject(direction) {
    const sequence = filteredProjects.some(item => item.id === activeProjectId) ? filteredProjects : projects;
    const index = sequence.findIndex(item => item.id === activeProjectId);
    const next = sequence[(index + direction + sequence.length) % sequence.length];
    renderProject(next.id);
    history.replaceState({ portfolioProject: true }, '', `#project=${next.slug}`);
  }
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-project]');
    if (trigger) showProject(Number(trigger.dataset.project), trigger);
  });
  $('.dialog-close').addEventListener('click', closeProject);
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeProject(); });
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) closeProject();
  });
  $('#previous-project').addEventListener('click', () => navigateProject(-1));
  $('#next-project').addEventListener('click', () => navigateProject(1));
  dialog.addEventListener('keydown', event => {
    if (event.target.tagName === 'IFRAME') return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); navigateProject(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); navigateProject(1); }
  });
  function handleProjectHash() {
    const match = location.hash.match(/^#project=(.+)$/);
    if (match) {
      const found = projects.find(project => project.slug === match[1]);
      if (found) showProject(found.id, null, false);
    } else if (dialog.open || dialogClosePending) {
      pushedProject = false;
      finishClose();
    }
  }
  window.addEventListener('popstate', handleProjectHash);

  const menuButton = $('.menu-toggle');
  const mobileNav = $('#mobile-nav');
  function closeMenu(restoreFocus = false) {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    mobileNav.hidden = true;
    if (!dialog.open) document.body.classList.remove('dialog-open');
    if (restoreFocus) menuButton.focus();
  }
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    if (!open) { closeMenu(); return; }
    mobileNav.hidden = false;
    menuButton.setAttribute('aria-expanded', 'true');
    menuButton.setAttribute('aria-label', 'Close navigation');
    document.body.classList.add('dialog-open');
    $('a', mobileNav).focus();
  });
  $$('a', mobileNav).forEach(link => link.addEventListener('click', () => closeMenu()));
  document.addEventListener('keydown', event => {
    if (mobileNav.hidden) return;
    if (event.key === 'Escape') closeMenu(true);
    if (event.key === 'Tab') {
      const first = menuButton;
      const last = $$('a', mobileNav).at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  $('#copy-email').addEventListener('click', async event => {
    const button = event.currentTarget;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText('menopixels@gmail.com');
      button.innerHTML = 'COPIED <span aria-hidden="true">✓</span>';
      $('#copy-status').textContent = 'Email address copied.';
      setTimeout(() => { button.innerHTML = 'COPY EMAIL <span aria-hidden="true">⧉</span>'; }, 2500);
    } catch {
      $('#copy-status').textContent = 'Copy this email address: menopixels@gmail.com';
      button.textContent = 'menopixels@gmail.com';
    }
  });
  const timeFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Colombo', hour: '2-digit', minute: '2-digit', hour12: false });
  function updateClock() { $('#local-time').textContent = `${timeFormat.format(new Date())} IN SRI LANKA`; }
  updateClock();
  setInterval(updateClock, 60000);
  $('#copyright-year').textContent = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Colombo', year: 'numeric' }).format(new Date());

  // One scheduled frame coordinates motion; native scrolling stays in control.
  const hero = $('.hero');
  const art = $('.hero-art');
  const artPieces = $$('.art-piece');
  // DOM order is back, main, front.
  const artSettings = [{ rotation: 12, depth: 25, travel: -85 }, { rotation: -7, depth: -18, travel: -35 }, { rotation: 7, depth: 38, travel: -145 }];
  artPieces.forEach((piece, index) => piece.style.setProperty('--resting-transform', `rotate(${artSettings[index].rotation}deg)`));
  const sequence = $('.film-sequence');
  const stage = $('.film-stage');
  const panels = $$('.feature-panel');
  const featureTabs = $$('[data-feature-jump]');
  const frameNumber = $('#frame-number');
  const progressBar = $('.page-progress span');
  const cursor = $('.cursor-label');
  let frameScheduled = false;
  let measurePending = true;
  let metrics = { filmTop: 0, filmTravel: 1, pageTravel: 1, heroHeight: 1 };
  let pointer = { x: 0, y: 0, currentX: 0, currentY: 0, screenX: -100, screenY: -100, overArt: false };
  let activeFeature = 0;
  let hoveredPreview = null;

  function requestFrame() {
    if (frameScheduled || document.hidden) return;
    frameScheduled = true;
    requestAnimationFrame(updateMotion);
  }
  function requestMeasure() { measurePending = true; requestFrame(); }
  function measure() {
    metrics = {
      filmTop: sequence.getBoundingClientRect().top + window.scrollY,
      filmTravel: Math.max(1, sequence.offsetHeight - stage.offsetHeight),
      pageTravel: Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
      heroHeight: hero.offsetHeight
    };
    measurePending = false;
  }
  function updateMotion() {
    frameScheduled = false;
    if (measurePending) measure();
    const y = window.scrollY;
    progressBar.style.transform = `scaleX(${clamp(y / metrics.pageTravel)})`;
    if (reduced) return;
    const ease = .105;
    pointer.currentX += (pointer.x - pointer.currentX) * ease;
    pointer.currentY += (pointer.y - pointer.currentY) * ease;
    if (y < metrics.heroHeight + 100) {
      const progress = clamp(y / metrics.heroHeight);
      artPieces.forEach((piece, index) => {
        const setting = artSettings[index];
        const px = finePointer.matches ? pointer.currentX * setting.depth : 0;
        const py = finePointer.matches ? pointer.currentY * setting.depth : 0;
        piece.style.transform = `translate3d(${px + progress * setting.travel * .2}px,${py + progress * setting.travel}px,0) rotate(${setting.rotation + progress * (index - 1) * 7}deg)`;
      });
      $('.art-asterisk').style.transform = `translateY(${-progress * 70}px) rotate(${12 + progress * 120}deg)`;
      $('.hero-copy').style.transform = `translateY(${progress * -22}px)`;
    }
    const filmProgress = clamp((y - metrics.filmTop) / metrics.filmTravel);
    if (y + window.innerHeight > metrics.filmTop - 200 && y < metrics.filmTop + sequence.offsetHeight + 100) {
      const timeline = filmProgress * 3;
      activeFeature = Math.min(2, Math.floor(timeline));
      panels.forEach((panel, index) => {
        const local = timeline - index;
        const incoming = clamp((local + .18) / .18);
        const outgoing = index === 2 ? 0 : clamp((local - .82) / .18);
        const visible = local >= -.18 && local <= 1.02;
        const opacity = index === 0 ? 1 : incoming;
        panel.style.opacity = visible ? Math.max(0, opacity - outgoing) : 0;
        panel.style.visibility = visible ? 'visible' : 'hidden';
        panel.style.pointerEvents = index === activeFeature ? 'auto' : 'none';
        panel.classList.toggle('is-active', index === activeFeature);
        panel.inert = index !== activeFeature;
        const copy = $('.feature-copy', panel);
        const image = $('.feature-image', panel);
        const entry = index === 0 ? 0 : 1 - incoming;
        copy.style.transform = `translate3d(0,${entry * 50 - outgoing * 45}px,0)`;
        const rotation = (index % 2 ? -3 : 3) * (1 - clamp(local));
        image.style.transform = `translate3d(${entry * 45 - outgoing * 40}px,${entry * 70 - outgoing * 60}px,0) rotate(${rotation + outgoing * -7}deg) scale(${1 + entry * .12 - outgoing * .07})`;
        featureTabs[index].style.setProperty('--feature-progress', clamp(local));
        featureTabs[index].classList.toggle('is-active', index === activeFeature);
        featureTabs[index].setAttribute('aria-pressed', String(index === activeFeature));
      });
      frameNumber.textContent = String(Math.round(filmProgress * 119) + 1).padStart(3, '0');
      $('.film-background').style.transform = `translateX(${(filmProgress - .5) * -70}px)`;
    }
    if (finePointer.matches) cursor.style.transform = `translate3d(${pointer.screenX - 39}px,${pointer.screenY - 39}px,0) scale(${hoveredPreview ? 1 : .6})`;
    if (Math.abs(pointer.currentX - pointer.x) > .002 || Math.abs(pointer.currentY - pointer.y) > .002) requestFrame();
  }
  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 760 && !mobileNav.hidden) closeMenu();
    requestMeasure();
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { updateClock(); requestMeasure(); } });
  document.addEventListener('pointermove', event => {
    if (reduced || !finePointer.matches) return;
    pointer.screenX = event.clientX;
    pointer.screenY = event.clientY;
    if (pointer.overArt) {
      const rect = art.getBoundingClientRect();
      pointer.x = clamp((event.clientX - rect.left) / rect.width, 0, 1) * 2 - 1;
      pointer.y = clamp((event.clientY - rect.top) / rect.height, 0, 1) * 2 - 1;
    }
    requestFrame();
  }, { passive: true });
  art.addEventListener('pointerenter', () => { pointer.overArt = true; });
  art.addEventListener('pointerleave', () => { pointer.overArt = false; pointer.x = pointer.y = 0; requestFrame(); });
  document.addEventListener('pointerover', event => {
    if (reduced || !finePointer.matches || dialog.open) return;
    const preview = event.target.closest('.project-cover, .feature-image, .art-piece');
    hoveredPreview = preview;
    cursor.classList.toggle('is-visible', Boolean(preview));
    if (preview) cursor.textContent = projects[Number(preview.dataset.project)]?.kind === 'video' ? 'PLAY ↗' : 'VIEW ↗';
    requestFrame();
  });
  document.addEventListener('pointerout', event => {
    if (!event.relatedTarget) { hoveredPreview = null; cursor.classList.remove('is-visible'); }
  });
  featureTabs.forEach((button, index) => button.addEventListener('click', () => {
    if (measurePending) measure();
    window.scrollTo({ top: metrics.filmTop + metrics.filmTravel * ((index + .35) / 3), behavior: reduced ? 'instant' : 'smooth' });
  }));
  function applyMotionPreference() {
    document.body.classList.toggle('motion-reduced', reduced);
    $('#motion-toggle').setAttribute('aria-pressed', String(reduced));
    $('#motion-toggle').innerHTML = `${reduced ? 'ENABLE MOTION' : 'REDUCE MOTION'} <span aria-hidden="true">◌</span>`;
    if (reduced) {
      panels.forEach(panel => { panel.inert = false; panel.style.pointerEvents = 'auto'; });
      $('.hero-copy').style.transform = '';
      $('.art-asterisk').style.transform = '';
    }
    requestMeasure();
  }
  $('#motion-toggle').addEventListener('click', () => {
    const top = sequence.getBoundingClientRect().top;
    reduced = !reduced;
    savePreference('menopixels-reduce-motion', String(reduced));
    applyMotionPreference();
    if (top < 0) sequence.scrollIntoView({ behavior: 'instant' });
  });
  motionPreference.addEventListener('change', event => { reduced = event.matches || readPreference('menopixels-reduce-motion') === 'true'; applyMotionPreference(); });

  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-revealed'); revealObserver.unobserve(entry.target); }
      });
    }, { threshold: .06, rootMargin: '0px 0px 40px 0px' });
    document.body.classList.add('motion-ready');
    $$('[data-reveal]').forEach(element => revealObserver.observe(element));
  }
  document.addEventListener('error', event => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || image.dataset.fallbackUsed) return;
    const original = image.dataset.original || projects.find(project => project.thumbnail && image.src.includes(project.thumbnail.split('/').pop().replace(/\.[^.]+$/, '')))?.thumbnail;
    if (original && !image.src.endsWith(original)) {
      image.dataset.fallbackUsed = 'true';
      image.removeAttribute('srcset');
      image.src = original;
    }
  }, true);
  if ('ResizeObserver' in window) new ResizeObserver(requestMeasure).observe(document.body);
  document.fonts?.ready.then(requestMeasure);
  window.addEventListener('load', requestMeasure, { once: true });
  renderCollection();
  applyMotionPreference();
  handleProjectHash();
})();
