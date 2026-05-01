/**
 * NEXUS EDUCATIONAL OS — Frontend (jQuery AJAX)
 * Founded by Vathanankbotra Dos
 *
 * Architecture:
 *   NexusAPI   → All $.ajax calls to backend
 *   NexusUI    → DOM rendering helpers
 *   NexusApp   → Main controller + event wiring
 */

'use strict';

/* ============================================================
   NEXUS API — jQuery AJAX Layer
   ============================================================ */
const NexusAPI = (function ($) {

  const BASE = '/api';
  let _searchTimer = null;

  function _ajax(endpoint, params) {
    return $.ajax({
      url: BASE + endpoint,
      method: 'GET',
      data: params || {},
      dataType: 'json',
      timeout: 8000
    });
  }

  return {
    getMeta: function () {
      return _ajax('/meta');
    },
    getDomains: function () {
      return _ajax('/domains');
    },
    getCourses: function (category) {
      const params = category && category !== 'all' ? { category } : {};
      return _ajax('/courses', params);
    },
    getCourseDetail: function (courseId) {
      // encode slashes: NEXUS/WEB/JQ-004 → NEXUS-WEB-JQ-004
      const encoded = courseId.replace(/\//g, '-').toLowerCase();
      return _ajax('/courses/' + encoded);
    },
    search: function (query, callback) {
      clearTimeout(_searchTimer);
      _searchTimer = setTimeout(function () {
        _ajax('/search', { q: query }).then(callback);
      }, 280);
    }
  };

}(jQuery));


/* ============================================================
   NEXUS UI — Rendering Helpers
   ============================================================ */
const NexusUI = (function () {

  /* Icon SVGs by type */
  const ICONS = {
    math: `<svg viewBox="0 0 28 28" fill="none">
      <path d="M4 14H24M14 4V24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <circle cx="14" cy="14" r="5" stroke="currentColor" stroke-width="1.5"/>
      <path d="M9 9L19 19M19 9L9 19" stroke="currentColor" stroke-width="1" opacity="0.4"/>
    </svg>`,
    python: `<svg viewBox="0 0 28 28" fill="none">
      <path d="M10 4C10 4 8 4 8 6V12C8 12 8 14 6 14C8 14 8 16 8 16V22C8 24 10 24 10 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M18 4C18 4 20 4 20 6V12C20 12 20 14 22 14C20 14 20 16 20 16V22C20 24 18 24 18 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="10.5" cy="10.5" r="1.5" fill="currentColor"/>
      <circle cx="17.5" cy="17.5" r="1.5" fill="currentColor"/>
    </svg>`,
    linux: `<svg viewBox="0 0 28 28" fill="none">
      <rect x="3" y="5" width="22" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/>
      <path d="M10 21L9 23H19L18 21" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M6 9L9 12L6 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M12 15H18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,
    ml: `<svg viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="3" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="6"  cy="8"  r="2" stroke="currentColor" stroke-width="1.2"/>
      <circle cx="22" cy="8"  r="2" stroke="currentColor" stroke-width="1.2"/>
      <circle cx="6"  cy="20" r="2" stroke="currentColor" stroke-width="1.2"/>
      <circle cx="22" cy="20" r="2" stroke="currentColor" stroke-width="1.2"/>
      <path d="M8 9L12 12M16 12L20 9M8 19L12 16M16 16L20 19" stroke="currentColor" stroke-width="1" opacity="0.7"/>
    </svg>`,
    analyst: `<svg viewBox="0 0 28 28" fill="none">
      <rect x="4"  y="14" width="4" height="10" rx="1" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.2"/>
      <rect x="12" y="9"  width="4" height="15" rx="1" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.2"/>
      <rect x="20" y="4"  width="4" height="20" rx="1" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.2"/>
    </svg>`,
    agile: `<svg viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="10" stroke="currentColor" stroke-width="1.5"/>
      <path d="M14 4V14L20 20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="14" cy="14" r="2" fill="currentColor"/>
    </svg>`,
    mleng: `<svg viewBox="0 0 28 28" fill="none">
      <path d="M6 22L14 6L22 22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M9 17H19" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="14" cy="6" r="2" fill="currentColor"/>
    </svg>`,
    algorithms: `<svg viewBox="0 0 28 28" fill="none">
      <path d="M5 8h6l3 4 3-4h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M8 8v4M20 8v4M5 20h18" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>
      <circle cx="14" cy="18" r="3" stroke="currentColor" stroke-width="1.5"/>
    </svg>`,
    neural: `<svg viewBox="0 0 28 28" fill="none">
      <circle cx="5" cy="9"  r="2" stroke="currentColor" stroke-width="1.2"/>
      <circle cx="5" cy="19" r="2" stroke="currentColor" stroke-width="1.2"/>
      <circle cx="14" cy="6"  r="2" stroke="currentColor" stroke-width="1.2"/>
      <circle cx="14" cy="14" r="2" stroke="currentColor" stroke-width="1.2"/>
      <circle cx="14" cy="22" r="2" stroke="currentColor" stroke-width="1.2"/>
      <circle cx="23" cy="14" r="2" stroke="currentColor" stroke-width="1.2"/>
      <path d="M7 9l5-2M7 9l5 5M7 19l5-5M7 19l5 3M16 6l5 8M16 14l5 0M16 22l5-8" stroke="currentColor" stroke-width="0.8" opacity="0.5"/>
    </svg>`,
    genai: `<svg viewBox="0 0 28 28" fill="none">
      <path d="M14 4L16 10H22L17 14L19 20L14 16L9 20L11 14L6 10H12L14 4Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="currentColor" opacity="0.2"/>
    </svg>`,
    security: `<svg viewBox="0 0 28 28" fill="none">
      <path d="M14 3L4 7V15C4 20.5 8.5 24.5 14 26C19.5 24.5 24 20.5 24 15V7L14 3Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M10 14l3 3 5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    web: `<svg viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="10" stroke="currentColor" stroke-width="1.5"/>
      <path d="M14 4C14 4 10 9 10 14C10 19 14 24 14 24M14 4C14 4 18 9 18 14C18 19 14 24 14 24M4 14H24" stroke="currentColor" stroke-width="1.2" opacity="0.7"/>
    </svg>`,
    react: `<svg viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="2.5" fill="currentColor"/>
      <ellipse cx="14" cy="14" rx="10" ry="4" stroke="currentColor" stroke-width="1.2"/>
      <ellipse cx="14" cy="14" rx="10" ry="4" stroke="currentColor" stroke-width="1.2" transform="rotate(60 14 14)"/>
      <ellipse cx="14" cy="14" rx="10" ry="4" stroke="currentColor" stroke-width="1.2" transform="rotate(-60 14 14)"/>
    </svg>`,
    async: `<svg viewBox="0 0 28 28" fill="none">
      <path d="M5 14C5 9 9 5 14 5C17 5 19.5 6.5 21 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M23 14C23 19 19 23 14 23C11 23 8.5 21.5 7 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M21 5V9H25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M7 23V19H3"  stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    jquery: `<svg viewBox="0 0 28 28" fill="none">
      <path d="M6 10C6 10 8 6 14 6C20 6 22 10 22 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M6 14C6 14 8 18 14 18C18 18 20 16 20 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="14" cy="14" r="3" stroke="currentColor" stroke-width="1.5"/>
      <path d="M14 3V7M14 21V25" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity="0.5"/>
    </svg>`
  };

  const EXT_MAP = {
    pdf: 'ext-pdf', ipynb: 'ext-ipynb', py: 'ext-py',
    sh: 'ext-sh', dir: 'ext-dir', sql: 'ext-sql',
    js: 'ext-js', html: 'ext-html', css: 'ext-css'
  };

  // Map source label → CSS class
  const SRC_CLASS = {
    'GFG': 'src-gfg',
    'W3S': 'src-w3s',
    'MDN': 'src-mdn',
    'FCC': 'src-fcc'
  };

  function buildSourceLinks(links) {
    if (!links || !links.length) return '';
    return '<span class="source-links">' +
      links.map(function (lk) {
        const cls = SRC_CLASS[lk.label] || 'src-gfg';
        return '<a class="source-link ' + cls + '" href="' + lk.url +
          '" target="_blank" rel="noopener noreferrer" title="Read on ' + lk.label + '">' +
          lk.label + '</a>';
      }).join('') +
      '</span>';
  }

  function buildLesson(lesson) {
    const extBadge = lesson.ext
      ? '<span class="file-ext ' + (EXT_MAP[lesson.ext] || '') + '">.' + lesson.ext + '</span>'
      : '';
    return '<li class="lesson-item">' +
      '<div class="lesson-dot"></div>' +
      '<span class="lesson-name">' + lesson.name + '</span>' +
      extBadge +
      buildSourceLinks(lesson.links) +
      '</li>';
  }

  function buildModule(mod) {
    return '<div class="branch-section">' +
      '<div class="branch-title">' + mod.title + '</div>' +
      '<ul class="lesson-list">' +
      (mod.lessons || []).map(buildLesson).join('') +
      '</ul></div>';
  }

  function buildCard(course) {
    const icon = ICONS[course.icon_type] || ICONS.web;
    const iconColored = icon.replace(/stroke="currentColor"/g, 'stroke="' + course.accent + '"')
                            .replace(/fill="currentColor"/g, 'fill="' + course.accent + '"');

    const pills = (course.pills || []).map(function (p) {
      return '<span class="module-pill">' + p + '</span>';
    }).join('');

    const modules = (course.modules || []).map(buildModule).join('');

    return '<div class="course-card" data-category="' + course.category + '" data-id="' + course.id + '" ' +
      'style="--card-accent:' + course.accent + ';--icon-color:' + course.accent + ';--icon-glow:' + course.icon_glow + '">' +

      '<div class="card-header">' +
        '<div class="card-icon-wrap">' + iconColored + '</div>' +
        '<div class="card-meta">' +
          '<div class="card-tag">' + course.tag + '</div>' +
          '<div class="card-title">' + course.title + '</div>' +
          '<div class="card-id">' + course.id + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card-body">' +
        '<div class="card-desc">' + course.desc + '</div>' +
        '<div class="progress-row">' +
          '<div class="progress-track"><div class="progress-fill" data-width="' + course.progress + '"></div></div>' +
          '<span class="progress-label">' + course.progress + '% INDEXED</span>' +
        '</div>' +
        '<div class="module-pills">' + pills + '</div>' +
      '</div>' +

      '<button class="expand-btn" data-id="' + course.id + '">' +
        '<span>EXPLORE MODULES</span>' +
        '<svg class="arrow" viewBox="0 0 16 16" fill="none">' +
          '<path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
        '</svg>' +
      '</button>' +

      '<div class="expand-panel">' +
        '<div class="expand-inner" data-modules-for="' + course.id + '">' +
          (modules || '<div class="loading-text" style="padding:12px 0">LOADING MODULES...</div>') +
        '</div>' +
      '</div>' +

      '</div>';
  }

  function buildSectionLabel(domain) {
    return '<div class="section-label" data-category="' + domain.id + '">' + domain.symbol + '</div>' +
      '<div class="courses-grid" id="grid-' + domain.id + '"></div>';
  }

  function animateProgressBars($scope) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.style.width = el.dataset.width + '%';
          io.unobserve(el);
        }
      });
    }, { threshold: 0.3 });
    $scope.find('.progress-fill').each(function () { io.observe(this); });
  }

  function applyTiltEffect($cards) {
    $cards.on('mousemove', function (e) {
      const rect = this.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width  / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      this.style.transform = 'translateY(-8px) scale(1.01) rotateY(' + (dx * 4) + 'deg) rotateX(' + (-dy * 4) + 'deg)';
    }).on('mouseleave', function () {
      this.style.transform = '';
    });
  }

  return {
    buildCard:          buildCard,
    buildSectionLabel:  buildSectionLabel,
    animateProgressBars:animateProgressBars,
    applyTiltEffect:    applyTiltEffect
  };

}());


/* ============================================================
   NEXUS APP — Main Controller
   ============================================================ */
$(function () {

  /* ── State ── */
  let allCourses = [];
  let allDomains = [];
  let activeFilter = 'all';

  /* ── Cached selectors ── */
  const $main       = $('#main-content');
  const $searchInput= $('#searchInput');
  const $filterTabs = $('#filter-tabs');
  const $tooltip    = $('#tooltip');
  const $statCourses= $('#stat-courses');
  const $statModules= $('#stat-modules');
  const $statDomains= $('#stat-domains');

  /* ── Cursor ── */
  (function () {
    const $c  = $('#cursor');
    const $cr = $('#cursorRing');
    let mx = 0, my = 0, rx = 0, ry = 0;
    $(document).on('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      $c.css({ left: mx, top: my });
    });
    (function animateRing() {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      $cr.css({ left: rx, top: ry });
      requestAnimationFrame(animateRing);
    }());
    $(document)
      .on('mousedown', function () { $c.css({ width: 20, height: 20 }); $cr.css('border-color', 'var(--cyan)'); })
      .on('mouseup',   function () { $c.css({ width: 12, height: 12 }); $cr.css('border-color', 'var(--cyan-border)'); });
  }());

  /* ── Digital Rain ── */
  (function () {
    const canvas = document.getElementById('rain-canvas');
    const ctx    = canvas.getContext('2d');
    let W, H, cols, drops;
    const CHARS = 'アイウエオカキクケコサシスセソタチツテトABCDEF0123456789∑∆π≈×÷';
    const FS = 14;
    function init() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
      cols  = Math.floor(W / FS);
      drops = Array.from({ length: cols }, function () { return Math.random() * -50; });
    }
    function draw() {
      ctx.fillStyle = 'rgba(5,5,5,0.05)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#00ffff';
      ctx.font = FS + 'px Share Tech Mono, monospace';
      for (let i = 0; i < drops.length; i++) {
        ctx.globalAlpha = Math.random() * 0.5 + 0.5;
        ctx.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], i * FS, drops[i] * FS);
        if (drops[i] * FS > H && Math.random() > 0.975) drops[i] = 0;
        drops[i] += 0.5;
      }
      ctx.globalAlpha = 1;
    }
    init();
    setInterval(draw, 60);
    $(window).on('resize', init);
  }());

  /* ── Loading helpers ── */
  function showLoading() {
    $main.html('<div class="loading-overlay"><div class="loading-spinner"></div><div class="loading-text">LOADING NEXUS DATA...</div></div>');
  }
  function showError(msg) {
    $main.html('<div class="error-msg">⚠ ' + (msg || 'CONNECTION FAILED — CHECK SERVER') + '</div>');
  }

  /* ── Render domains + courses into DOM ── */
  function renderAll(domains, courses) {
    let html = '';
    domains.forEach(function (d) {
      html += NexusUI.buildSectionLabel(d);
    });
    $main.html(html);

    courses.forEach(function (c) {
      const $grid = $('#grid-' + c.category);
      if ($grid.length) {
        $grid.append(NexusUI.buildCard(c));
      }
    });

    const $cards = $main.find('.course-card');
    NexusUI.animateProgressBars($main);
    NexusUI.applyTiltEffect($cards);
    bindCardExpand($cards);
    bindTooltip($cards);
  }

  /* ── Card expand (lazy-loads detail if not yet loaded) ── */
  function bindCardExpand($cards) {
    $cards.on('click', '.expand-btn', function () {
      const $card   = $(this).closest('.course-card');
      const courseId= $card.data('id');
      const isOpen  = $card.hasClass('expanded');

      // Close all others
      $main.find('.course-card.expanded').not($card).removeClass('expanded');

      if (isOpen) {
        $card.removeClass('expanded');
        return;
      }

      // Check if detail already loaded
      const $inner = $card.find('.expand-inner');
      if ($inner.data('loaded')) {
        $card.addClass('expanded');
        return;
      }

      // Lazy-load from API
      $inner.html('<div class="loading-text" style="padding:12px 0">FETCHING MODULE DATA...</div>');
      $card.addClass('expanded');

      NexusAPI.getCourseDetail(courseId)
        .done(function (res) {
          if (!res.success || !res.course) return;
          const modules = (res.course.modules || []).map(function (m) {
            return NexusUI.buildCard && buildModuleHTML(m);
          }).join('');
          $inner.html(modules || '<div style="padding:10px;color:var(--text-muted);font-size:0.8rem;">No modules available.</div>');
          $inner.data('loaded', true);
          NexusUI.animateProgressBars($inner);
        })
        .fail(function () {
          $inner.html('<div class="error-msg" style="font-size:0.7rem;padding:10px 0;">MODULE FETCH FAILED</div>');
        });
    });
  }

  function buildModuleHTML(mod) {
    const SRC_CLASS = { 'GFG': 'src-gfg', 'W3S': 'src-w3s', 'MDN': 'src-mdn', 'FCC': 'src-fcc' };
    const EXT_MAP   = { pdf:'ext-pdf', ipynb:'ext-ipynb', py:'ext-py', sh:'ext-sh', dir:'ext-dir', sql:'ext-sql', js:'ext-js', html:'ext-html', css:'ext-css' };

    const lessons = (mod.lessons || []).map(function (l) {
      const ext = l.ext ? '<span class="file-ext ' + (EXT_MAP[l.ext] || '') + '">.' + l.ext + '</span>' : '';
      const srcs = (l.links || []).map(function (lk) {
        return '<a class="source-link ' + (SRC_CLASS[lk.label] || 'src-gfg') + '" href="' + lk.url +
          '" target="_blank" rel="noopener">' + lk.label + '</a>';
      }).join('');
      const srcWrap = srcs ? '<span class="source-links">' + srcs + '</span>' : '';
      return '<li class="lesson-item"><div class="lesson-dot"></div><span class="lesson-name">' + l.name + '</span>' + ext + srcWrap + '</li>';
    }).join('');

    return '<div class="branch-section">' +
      '<div class="branch-title">' + mod.title + '</div>' +
      '<ul class="lesson-list">' + lessons + '</ul></div>';
  }

  /* ── Tooltip ── */
  function bindTooltip($cards) {
    let tt;
    $cards.on('mouseenter', function () {
      clearTimeout(tt);
      $tooltip.addClass('show');
      tt = setTimeout(function () { $tooltip.removeClass('show'); }, 2000);
    });
  }

  /* ── Filter tabs ── */
  function buildFilterTabs(domains) {
    let html = '<button class="filter-tab active" data-filter="all">ALL DOMAINS</button>';
    domains.forEach(function (d) {
      html += '<button class="filter-tab" data-filter="' + d.id + '">' + d.label + '</button>';
    });
    $filterTabs.html(html);

    $filterTabs.on('click', '.filter-tab', function () {
      const $tab = $(this);
      $filterTabs.find('.filter-tab').removeClass('active');
      $tab.addClass('active');
      activeFilter = $tab.data('filter');
      applyFilter(activeFilter);
      $searchInput.val('');
    });
  }

  function applyFilter(filter) {
    const $cards    = $main.find('.course-card');
    const $sections = $main.find('.section-label');
    const $grids    = $main.find('.courses-grid');

    $cards.each(function () {
      const match = filter === 'all' || $(this).data('category') === filter;
      $(this).toggleClass('hidden', !match);
    });

    $sections.each(function () {
      const cat = $(this).data('category');
      const hasVis = $main.find('.course-card[data-category="' + cat + '"]:not(.hidden)').length > 0;
      $(this).toggle(filter === 'all' || cat === filter);
      $grids.filter('#grid-' + cat).toggle(filter === 'all' || cat === filter);
    });
  }

  /* ── Live search via AJAX ── */
  $searchInput.on('input', function () {
    const q = $(this).val().trim();
    $clearSearch.toggleClass('show', q.length > 0);

    if (!q) {
      $filterTabs.find('[data-filter="' + activeFilter + '"]').trigger('click');
      return;
    }
    // Reset tabs visually
    $filterTabs.find('.filter-tab').removeClass('active');
    $filterTabs.find('[data-filter="all"]').addClass('active');

    NexusAPI.search(q, function (res) {
      if (!res || !res.courses) return;
      const matchIds = {};
      res.courses.forEach(function (c) { matchIds[c.id] = true; });

      $main.find('.course-card').each(function () {
        const id = $(this).data('id');
        $(this).toggleClass('hidden', !matchIds[id]);
      });

      $main.find('.section-label').each(function () {
        const cat = $(this).data('category');
        const hasVis = $main.find('.course-card[data-category="' + cat + '"]:not(.hidden)').length > 0;
        $(this).toggle(hasVis);
        $main.find('#grid-' + cat).toggle(hasVis);
      });
    });
  });

  /* ── Bootstrap: load meta + domains + courses ── */
  function init() {
    showLoading();

    // Load meta stats
    NexusAPI.getMeta().done(function (res) {
      if (!res.meta) return;
      $statCourses.text(res.meta.total_courses);
      $statModules.text(res.meta.total_modules + '+');
      $statDomains.text('0' + res.meta.domains);
    });

    // Load domains + courses in parallel
    $.when(NexusAPI.getDomains(), NexusAPI.getCourses())
      .done(function (domRes, courseRes) {
        allDomains = domRes[0].domains || [];
        allCourses = courseRes[0].courses || [];

        buildFilterTabs(allDomains);
        renderAll(allDomains, allCourses);
      })
      .fail(function () {
        showError('NEXUS API OFFLINE — ENSURE SERVER IS RUNNING ON PORT 3000');
      });
  }

  init();

  /* ── Auto-Shutdown ── */
  window.addEventListener('beforeunload', function () {
    // navigator.sendBeacon is reliable for firing a request just before page close
    navigator.sendBeacon('/api/shutdown');
  });

});
ator.sendBeacon('/api/shutdown');
  });

});
