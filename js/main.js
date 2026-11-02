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
  const imageMarkup = (project, eager = false) => `<img src="${optimized(project)}" srcset="${optimized(project, 480)} 480w, ${optimized(project, 800)} 800w, ${optimized(project, 1280)} 1280w" sizes="(max-width: 760px) 100vw, 45vw" alt="${esc(project.title)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" width="800" height="${project.kind === 'video' ? 450 : 960}" data-original="${esc(project.thumbnail)}">`;
  const digitalMarkup = project => `<div class="digital-cover digital-${project.style}" aria-hidden="true"><span class="digital-eyebrow">${project.eyebrow}</span><span class="digital-title">${esc(project.displayTitle)}</span><span class="digital-decoration">${project.decoration}</span><span class="digital-bottom">${project.tagline}<span>↗</span></span></div>`;

  const grid = $('#portfolioGrid');
  const search = $('#project-search');
  let currentFilter = 'all';
  let filteredProjects = [];
  let listView = false;
  let expanded = false;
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
    const shown = currentFilter === 'all' && !term && !expanded ? filteredProjects.slice(0, 6) : filteredProjects;
    $('#show-all').hidden = shown.length === filteredProjects.length;
    grid.innerHTML = shown.map((project, index) => `<article class="project-card" data-kind="${project.kind}" style="transition-delay:${Math.min(index % 3, 2) * 55}ms"><button class="project-cover" data-project="${project.id}" aria-label="${project.kind === 'video' ? 'Play' : 'View'} ${esc(project.displayTitle)}">${project.kind === 'digital' ? digitalMarkup(project) : imageMarkup(project)}<span class="card-number">${String(project.id + 1).padStart(2, '0')}</span><span class="card-action ${project.kind === 'video' ? 'play-action' : ''}" aria-hidden="true">${project.kind === 'video' ? '▶' : '↗'}</span></button><div class="card-info"><div><h3><button class="card-title" data-project="${project.id}">${esc(project.displayTitle)}</button></h3><p>${esc(project.category)}</p>${project.kind === 'digital' ? `<a class="card-live-link" href="${project.media}" target="_blank" rel="noopener noreferrer">${project.demo ? 'Visit concept' : 'Visit project'} ↗</a>` : ''}</div><span>${project.kind === 'video' ? 'Film' : project.kind === 'digital' ? 'WEB' : 'Design'}</span></div></article>`).join('');
    $('#empty-state').hidden = filteredProjects.length > 0;
    $('#archive-count').textContent = `${shown.length} of ${filteredProjects.length} projects`;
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
  $('#show-all').addEventListener('click', () => {
    expanded = true;
    renderCollection();
    const next = $$('.project-cover', grid)[6];
    if (next) next.focus({ preventScroll: true });
  });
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
    $('span:last-child', event.currentTarget).textContent = listView ? 'Gallery view' : 'List view';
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
      media = `<div class="dialog-media dialog-video poster"><img src="${optimized(project, 1280)}" alt="${esc(project.title)}" data-original="${esc(project.thumbnail)}"><button class="load-video" aria-label="Play ${esc(project.displayTitle)}"><span aria-hidden="true">▶</span>Play film</button></div>`;
    } else if (project.kind === 'digital') {
      media = `<div class="dialog-media dialog-digital">${digitalMarkup(project)}</div>`;
    } else {
      media = `<div class="dialog-media"><img src="${esc(project.media)}" alt="${esc(project.title)}"></div>`;
    }
    $('#dialog-category').textContent = `${project.category}`;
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
        fallback.innerHTML = '<span aria-hidden="true">↗</span>Watch on YouTube';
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
    if (restoreFocus) menuButton.focus();
  }
  menuButton.addEventListener('click', () => {
    if (!mobileNav.hidden) return closeMenu();
    mobileNav.hidden = false;
    menuButton.setAttribute('aria-expanded', 'true');
    menuButton.setAttribute('aria-label', 'Close navigation');
    $('a', mobileNav).focus();
  });
  $$('a', mobileNav).forEach(link => link.addEventListener('click', () => closeMenu()));
  document.addEventListener('keydown', event => {
    if (mobileNav.hidden) return;
    if (event.key === 'Escape') closeMenu(true);
    if (event.key === 'Tab') {
      const last = $$('a', mobileNav).at(-1);
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); menuButton.focus(); }
      else if (event.shiftKey && document.activeElement === menuButton) { event.preventDefault(); last.focus(); }
    }
  });
  $('#copyright-year').textContent = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Colombo', year: 'numeric' }).format(new Date());

  const world = $('.visual-world');
  const stage = $('.visual-stage');
  const floaters = $$('.floating-work');
  const hero = $('.hero');
  const portrait = $('.portrait-wrap');
  const heroTitle = $('.hero h1');
  const introHeading = $('.word-reveal');
  const words = introHeading.textContent.trim().split(/\s+/);
  introHeading.setAttribute('aria-label', words.join(' '));
  introHeading.innerHTML = words.map(word => `<span aria-hidden="true">${esc(word)}</span>`).join(' ');
  const wordElements = $$('span', introHeading);
  let measurePending = true;
  let scheduled = false;
  let bounds = {};
  let point = { x: 0, y: 0, currentX: 0, currentY: 0 };
  const motionSettings = [
    { x: -65, travel: -360, rotate: -8, depth: 13 },
    { x: 75, travel: -260, rotate: 7, depth: -9 },
    { x: 60, travel: -500, rotate: 9, depth: 12 },
    { x: -55, travel: -420, rotate: -5, depth: -15 }
  ];
  function requestFrame() {
    if (scheduled || document.hidden) return;
    scheduled = true;
    requestAnimationFrame(animate);
  }
  function requestMeasure() { measurePending = true; requestFrame(); }
  function measure() {
    bounds = {
      worldTop: world.getBoundingClientRect().top + scrollY,
      worldTravel: Math.max(1, world.offsetHeight - stage.offsetHeight),
      introTop: introHeading.getBoundingClientRect().top + scrollY,
      introHeight: introHeading.offsetHeight,
      heroHeight: hero.offsetHeight,
      viewport: innerHeight
    };
    measurePending = false;
  }
  function animate() {
    scheduled = false;
    if (measurePending) measure();
    if (reduced) return;
    const y = scrollY;
    point.currentX += (point.x - point.currentX) * .1;
    point.currentY += (point.y - point.currentY) * .1;
    if (y < bounds.heroHeight + 100) {
      const p = clamp(y / bounds.heroHeight);
      portrait.style.transform = `translate3d(${point.currentX * 7}px,${p * 65 + point.currentY * 5}px,0) rotate(${point.currentX * .7}deg)`;
      heroTitle.style.transform = `translate3d(0,${p * -65}px,0)`;
    }
    const wordProgress = clamp((y + bounds.viewport * .83 - bounds.introTop) / (bounds.introHeight + bounds.viewport * .3));
    wordElements.forEach((word, i) => { word.style.color = i / words.length <= wordProgress ? '#171916' : '#85867e'; });
    if (y + bounds.viewport > bounds.worldTop - 100 && y < bounds.worldTop + world.offsetHeight + 100) {
      const p = clamp((y - bounds.worldTop) / bounds.worldTravel);
      const small = innerWidth < 761;
      floaters.forEach((el, i) => {
        const setting = motionSettings[i];
        const movement = small ? .62 : 1;
        const entry = clamp((y + bounds.viewport - bounds.worldTop) / bounds.viewport);
        el.style.transform = `translate3d(${p * setting.x * movement + point.currentX * setting.depth}px,${p * setting.travel * movement + (1 - entry) * 80}px,0) rotate(${setting.rotate + p * (i % 2 ? -8 : 7)}deg) scale(${1 + p * .08})`;
      });
      $('.visual-title').style.transform = `scale(${.92 + p * .13})`;
    }
    if (Math.abs(point.x - point.currentX) > .002 || Math.abs(point.y - point.currentY) > .002) requestFrame();
  }
  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', () => { if (innerWidth > 760) closeMenu(); requestMeasure(); }, { passive: true });
  document.addEventListener('pointermove', event => {
    if (reduced || !finePointer.matches) return;
    point.x = (event.clientX / innerWidth - .5) * 2;
    point.y = (event.clientY / innerHeight - .5) * 2;
    requestFrame();
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) requestMeasure(); });
  function applyMotionPreference() {
    document.body.classList.toggle('motion-reduced', reduced);
    $('#motion-toggle').setAttribute('aria-pressed', String(reduced));
    $('#motion-toggle').textContent = reduced ? 'Enable motion' : 'Reduce motion';
    requestMeasure();
  }
  $('#motion-toggle').addEventListener('click', () => {
    reduced = !reduced;
    savePreference('menopixels-reduce-motion', String(reduced));
    applyMotionPreference();
  });
  motionPreference.addEventListener('change', event => {
    reduced = event.matches || readPreference('menopixels-reduce-motion') === 'true';
    applyMotionPreference();
  });
  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-revealed'); revealObserver.unobserve(entry.target); }
      });
    }, { threshold: .04, rootMargin: '0px 0px 30px 0px' });
    document.body.classList.add('motion-ready');
    $$('[data-reveal]').forEach(el => revealObserver.observe(el));
  }
  document.addEventListener('error', event => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement) || img.dataset.fallbackUsed) return;
    const original = img.dataset.original;
    if (original) { img.dataset.fallbackUsed = 'true'; img.removeAttribute('srcset'); img.src = original; }
  }, true);
  if ('ResizeObserver' in window) new ResizeObserver(requestMeasure).observe(document.body);
  document.fonts?.ready.then(requestMeasure);
  window.addEventListener('load', requestMeasure, { once: true });
  renderCollection();
  applyMotionPreference();
  handleProjectHash();
})();
