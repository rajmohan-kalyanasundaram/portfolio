/* Portfolio renderer.
   Reads everything from data/data.js (window.PORTFOLIO) and builds the page.
   You do not need to edit this file to update your content. */
(function () {
  'use strict';

  var D = window.PORTFOLIO;
  var app = document.getElementById('app');
  /* Preview mode: used by the admin page's "Preview" button to show unsaved edits. */
  var previewing = false;
  try {
    if (/[?&]preview=1/.test(location.search)) {
      var pv = localStorage.getItem('pf-preview-data');
      if (pv) { D = JSON.parse(pv); previewing = true; }
    }
  } catch (e) {}
  if (!D) {
    app.textContent = 'Could not load data/data.js. Please check the file is present and has no typing mistakes.';
    return;
  }
  document.documentElement.classList.add('js');

  var P = D.person || {};
  var NOW = new Date();
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var TYPE_LABEL = { journal: 'Journal', conference: 'Conference', chapter: 'Book chapter' };
  var TYPE_PLURAL = { journal: 'Journals', conference: 'Conferences', chapter: 'Book chapters' };

  /* ---------- tiny DOM helpers ---------- */
  var SVGNS = 'http://www.w3.org/2000/svg';
  var ICONS = {
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5M12 13.500a2.500 2.500 0 0 1 5 0V16"/>',
    github: '<path d="M9 19c-5 1.500-5-2.500-7-3m14 6v-3.870a3.370 3.370 0 0 0-.940-2.610c3.140-.350 6.440-1.540 6.440-7A5.440 5.440 0 0 0 20 4.770 5.070 5.070 0 0 0 19.910 1S18.730.650 16 2.480a13.380 13.380 0 0 0-7 0C6.270.650 5.090 1 5.090 1A5.070 5.070 0 0 0 5 4.770a5.440 5.440 0 0 0-1.500 3.780c0 5.420 3.300 6.610 6.440 7A3.370 3.370 0 0 0 9 18.130V22"/>',
    scholar: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
    orcid: '<circle cx="12" cy="12" r="9"/><path d="M9 8v8M12 8h1.500a3.500 3.500 0 0 1 0 8H12z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5"/>',
    moon: '<path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  function icon(name) {
    var s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('class', 'i');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = ICONS[name] || ICONS.link;
    return s;
  }
  function add(node, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(node, x); }); return; }
    node.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  }
  function el(tag, attrs) {
    var n = document.createElement(tag), k, v;
    if (attrs) {
      for (k in attrs) {
        v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'text') n.textContent = v;
        else if (k === 'class') n.className = v;
        else n.setAttribute(k, v === true ? '' : v);
      }
    }
    for (var i = 2; i < arguments.length; i++) add(n, arguments[i]);
    return n;
  }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function has(a) { return Array.isArray(a) && a.length > 0; }

  /* ---------- dates ---------- */
  function parse(d) {
    var m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(d || '');
    return m ? { y: +m[1], m: +m[2], d: m[3] ? +m[3] : 0 } : null;
  }
  function fmt(d) {
    var p = parse(d);
    if (!p) return d || '';
    return (p.d ? p.d + ' ' : '') + MON[p.m - 1] + ' ' + p.y;
  }
  function duration(a, b) {
    var p = parse(a), q = b ? parse(b) : { y: NOW.getFullYear(), m: NOW.getMonth() + 1 };
    if (!p || !q) return '';
    var mo = (q.y - p.y) * 12 + (q.m - p.m), y = Math.floor(mo / 12), m = mo % 12, out = [];
    if (y) out.push(y + (y === 1 ? ' yr' : ' yrs'));
    if (m) out.push(m + (m === 1 ? ' mo' : ' mos'));
    return out.join(' ');
  }

  /* ---------- bold your own name inside author lists ---------- */
  var aliases = (P.authorAliases || []).slice().sort(function (a, b) { return b.length - a.length; });
  var aliasRx = aliases.length ? new RegExp('(' + aliases.map(esc).join('|') + ')', 'g') : null;
  function authors(str) {
    var frag = document.createDocumentFragment();
    if (!aliasRx) { frag.appendChild(document.createTextNode(str || '')); return frag; }
    (str || '').split(aliasRx).forEach(function (part, i) {
      frag.appendChild(i % 2 ? el('strong', { class: 'me', text: part }) : document.createTextNode(part));
    });
    return frag;
  }

  /* ---------- page title / description from data ---------- */
  if (D.site && D.site.title) document.title = D.site.title;
  var md = document.querySelector('meta[name="description"]');
  if (md && D.site && D.site.description) md.setAttribute('content', D.site.description);

  /* ---------- section scaffolding ---------- */
  var navItems = [], counter = 0, sections = [];
  function section(id, label, title, body, opts) {
    opts = opts || {};
    counter += 1;
    if (opts.nav !== false) navItems.push({ id: id, label: label });
    opts.alt = counter % 2 === 0;   // alternate background automatically, whatever sections are visible
    var head = el('div', { class: 'section-head reveal' },
      el('p', { class: 'kicker' }, el('span', { class: 'num', text: pad(counter) }), el('span', { text: label })),
      el('h2', { text: title }),
      opts.intro ? el('p', { class: 'section-intro', text: opts.intro }) : null);
    var s = el('section', { class: 'section' + (opts.alt ? ' alt' : ''), id: id },
      el('div', { class: 'wrap section-grid' }, head, el('div', { class: 'section-body' }, body)));
    sections.push(s);
    return s;
  }
  function chips(list, cls) {
    return el('ul', { class: 'chips' + (cls ? ' ' + cls : '') }, list.map(function (t) { return el('li', { text: t }); }));
  }

  /* ---------- counts for the stat strip ---------- */
  function autoCount(kind) {
    if (kind === 'publications') return (D.publications || []).length;
    if (kind === 'patents') return (D.patents || []).length;
    if (kind === 'fdp') return (D.fdp || []).length;
    if (kind === 'projects') return (D.projects || []).length;
    if (kind === 'awards') return (D.awards || []).length;
    if (kind === 'memberships') return (D.memberships || []).length;
    return '';
  }

  /* ======================================================================
     HERO
     ====================================================================== */
  function buildHero() {
    var cv = has(D.cv) ? D.cv[0] : null;
    var socials = (P.social || []).map(function (s) {
      return el('a', { class: 'icon-link', href: s.url, target: '_blank', rel: 'noopener', 'aria-label': s.label, title: s.label }, icon(s.icon || 'link'));
    });
    if (P.email) socials.unshift(el('a', { class: 'icon-link', href: 'mailto:' + P.email, 'aria-label': 'Email', title: 'Email' }, icon('mail')));

    var stats = (D.stats || []).map(function (s) {
      var v = s.auto ? autoCount(s.auto) : s.value;
      return el('div', { class: 'stat' }, el('b', { text: v }), el('span', { text: s.label }));
    });

    var photo = P.photo ? el('figure', { class: 'portrait reveal' },
      el('img', { src: P.photo, alt: P.name || 'Portrait', width: 414, height: 464, fetchpriority: 'high' })) : null;

    return el('header', { class: 'hero', id: 'home' },
      el('div', { class: 'wrap hero-grid' },
        el('div', { class: 'hero-copy' },
          el('p', { class: 'eyebrow reveal' }, P.title || ''),
          el('h1', { class: 'reveal', text: P.name || '' }),
          el('p', { class: 'affil reveal' }, [P.department, P.institution].filter(Boolean).join(' · ')),
          P.tagline ? el('p', { class: 'tagline reveal', text: P.tagline }) : null,
          has(P.interests) ? chips(P.interests, 'reveal') : null,
          el('div', { class: 'cta-row reveal' },
            cv ? el('a', { class: 'btn primary', href: cv.file, download: true }, icon('download'), 'Download CV') : null,
            el('a', { class: 'btn ghost', href: '#contact' }, 'Get in touch', icon('arrow')),
            el('span', { class: 'cta-social' }, socials))),
        photo),
      has(stats) ? el('div', { class: 'wrap' }, el('div', { class: 'stats reveal' }, stats)) : null);
  }

  /* ======================================================================
     ABOUT
     ====================================================================== */
  function buildAbout() {
    var A = D.about;
    if (!A) return;
    var left = el('div', { class: 'prose' },
      (A.paragraphs || []).map(function (t, i) { return el('p', { class: i === 0 ? 'lead' : '', text: t }); }),
      A.objective ? el('blockquote', { class: 'quote' }, el('p', { text: A.objective })) : null,
      has(A.strengths) ? [el('h3', { class: 'minor', text: 'Personal strengths' }), chips(A.strengths)] : null);
    var facts = has(A.facts) ? el('dl', { class: 'facts' }, A.facts.map(function (f) {
      return el('div', null, el('dt', { text: f.label }), el('dd', { text: f.value }));
    })) : null;
    return section('about', 'About', 'Profile', el('div', { class: 'about-grid reveal' }, left, facts));
  }

  /* ======================================================================
     RESEARCH
     ====================================================================== */
  function buildResearch() {
    var R = D.research;
    if (!R) return;
    var body = el('div', { class: 'reveal' },
      R.thesisTitle ? el('div', { class: 'thesis' }, el('span', { class: 'label', text: 'Thesis' }), el('p', { class: 'thesis-title', text: R.thesisTitle })) : null,
      el('div', { class: 'prose' }, (R.paragraphs || []).map(function (t) { return el('p', { text: t }); })),
      el('div', { class: 'two-col' },
        has(R.methods) ? el('div', null, el('h3', { class: 'minor', text: 'Methods investigated' }), chips(R.methods)) : null,
        has(R.datasets) ? el('div', null, el('h3', { class: 'minor', text: 'Evaluated on' }), chips(R.datasets)) : null));
    return section('research', 'Research', R.heading || 'Research', body, { alt: true });
  }

  /* ======================================================================
     PUBLICATIONS  (filter + search + show more)
     ====================================================================== */
  function buildPublications() {
    var pubs = (D.publications || []).map(function (p, i) { p._i = i; return p; })
      .sort(function (a, b) { return (b.year - a.year) || (a._i - b._i); });
    if (!pubs.length) return;

    var types = ['journal', 'conference', 'chapter'].filter(function (t) { return pubs.some(function (p) { return p.type === t; }); });
    var state = { type: 'all', q: '', expanded: false };
    var LIMIT = 8;

    var chipBar = el('div', { class: 'filters', role: 'group', 'aria-label': 'Filter publications' });
    var search = el('input', { class: 'search-input', type: 'search', placeholder: 'Search title, author or venue', 'aria-label': 'Search publications' });
    var list = el('ol', { class: 'pubs' });
    var count = el('p', { class: 'muted small count', 'aria-live': 'polite' });
    var more = el('button', { class: 'btn ghost', type: 'button' });

    function counts(t) { return t === 'all' ? pubs.length : pubs.filter(function (p) { return p.type === t; }).length; }
    function makeChip(t, label) {
      var b = el('button', { type: 'button', class: 'filter' + (state.type === t ? ' active' : ''), 'data-t': t, 'aria-pressed': state.type === t ? 'true' : 'false' },
        label, el('span', { class: 'n', text: counts(t) }));
      b.addEventListener('click', function () { state.type = t; state.expanded = false; draw(); });
      return b;
    }
    function row(p) {
      return el('li', { class: 'pub' },
        el('span', { class: 'pub-year', text: p.year }),
        el('div', { class: 'pub-main' },
          el('h3', { class: 'pub-title', text: p.title }),
          el('p', { class: 'pub-authors' }, authors(p.authors)),
          el('p', { class: 'pub-venue' },
            el('em', { text: p.venue || '' }),
            p.details ? el('span', { text: ' · ' + p.details }) : null)),
        el('span', { class: 'tag t-' + p.type, text: TYPE_LABEL[p.type] || p.type }));
    }
    function draw() {
      var q = state.q.trim().toLowerCase();
      var hits = pubs.filter(function (p) {
        if (state.type !== 'all' && p.type !== state.type) return false;
        if (!q) return true;
        return (p.title + ' ' + p.authors + ' ' + p.venue + ' ' + (p.details || '') + ' ' + p.year).toLowerCase().indexOf(q) > -1;
      });
      var filtering = state.type !== 'all' || q;
      var shown = (state.expanded || filtering) ? hits : hits.slice(0, LIMIT);
      list.textContent = '';
      shown.forEach(function (p) { list.appendChild(row(p)); });
      if (!hits.length) list.appendChild(el('li', { class: 'empty', text: 'No publications match your search.' }));
      count.textContent = 'Showing ' + shown.length + ' of ' + pubs.length;
      more.textContent = 'Show all ' + pubs.length + ' publications';
      more.hidden = !!filtering || state.expanded || hits.length <= LIMIT;
      chipBar.textContent = '';
      chipBar.appendChild(makeChip('all', 'All'));
      types.forEach(function (t) { chipBar.appendChild(makeChip(t, TYPE_PLURAL[t])); });
    }
    more.addEventListener('click', function () { state.expanded = true; draw(); });
    search.addEventListener('input', function () { state.q = search.value; draw(); });
    draw();

    var M = D.metrics || {}, mItems = (M.items || []).filter(function (m) { return m.value !== '' && m.value != null; });
    var metrics = mItems.length ? el('div', { class: 'metrics' },
      el('div', { class: 'metric-row' }, mItems.map(function (m) { return el('div', { class: 'metric' }, el('b', { text: m.value }), el('span', { text: m.label })); })),
      M.note ? el('p', { class: 'small muted', text: M.note }) : null) : null;

    var body = el('div', { class: 'reveal' },
      metrics,
      el('div', { class: 'toolbar' }, chipBar, el('label', { class: 'search' }, icon('search'), search)),
      list,
      el('div', { class: 'list-foot' }, count, more));
    return section('publications', 'Publications', 'Research publications', body);
  }

  /* ======================================================================
     PATENTS
     ====================================================================== */
  function buildPatents() {
    if (!has(D.patents)) return;
    var items = D.patents.slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); });
    var body = el('ul', { class: 'patents reveal' }, items.map(function (p, i) {
      return el('li', { class: 'patent' },
        el('span', { class: 'patent-no', text: pad(i + 1) }),
        el('p', { class: 'patent-title', text: p.title }),
        el('span', { class: 'patent-date', text: fmt(p.date) }));
    }));
    return section('patents', 'Patents', 'Patent publications', body, { alt: true });
  }

  /* ======================================================================
     EXPERIENCE
     ====================================================================== */
  function buildExperience() {
    if (!has(D.experience)) return;
    var body = el('ol', { class: 'timeline reveal' }, D.experience.map(function (x) {
      var dur = x.duration || duration(x.from, x.to);
      return el('li', { class: 'tl-item' },
        el('p', { class: 'tl-when' }, fmt(x.from) + ' – ' + (x.to ? fmt(x.to) : 'Present'), dur ? el('span', { text: dur }) : null),
        el('h3', { text: x.role }),
        el('p', { class: 'tl-org', text: x.org }),
        x.note ? el('p', { class: 'tl-note', text: x.note }) : null);
    }));
    return section('experience', 'Experience', 'Professional experience', body);
  }

  /* ======================================================================
     EDUCATION
     ====================================================================== */
  function buildEducation() {
    if (!has(D.education)) return;
    var body = el('div', { class: 'edu-grid reveal' }, D.education.map(function (e) {
      return el('article', { class: 'edu' },
        el('p', { class: 'edu-year', text: e.year }),
        el('h3', null, e.degree, e.field ? el('span', { text: ' ' + e.field }) : null),
        el('p', { class: 'edu-inst', text: e.institution }),
        e.result ? el('p', { class: 'edu-result', text: e.result }) : null);
    }));
    return section('education', 'Education', 'Qualifications', body, { alt: true });
  }

  /* ======================================================================
     PROJECTS  +  RECOGNITION & SERVICE (all optional, hidden when empty)
     ====================================================================== */
  function buildProjects() {
    if (!has(D.projects)) return;
    var body = el('ul', { class: 'projects reveal' }, D.projects.map(function (p) {
      var meta = [p.role, p.agency, p.amount, p.period].filter(Boolean).join(' · ');
      return el('li', { class: 'project' },
        el('div', null, el('h3', { text: p.title }), meta ? el('p', { class: 'project-meta', text: meta }) : null),
        p.status ? el('span', { class: 'tag', text: p.status }) : null);
    }));
    return section('projects', 'Projects', 'Funded projects & consultancy', body, { nav: false });
  }
  function buildRecognition() {
    function group(title, items, map) {
      if (!has(items)) return null;
      return el('div', null, el('h3', { class: 'minor', text: title }),
        el('ul', { class: 'plain' }, items.map(function (x) {
          var m = map(x);
          return el('li', null, el('p', { class: 'pl-title', text: m[0] }), m[1] ? el('p', { class: 'pl-org', text: m[1] }) : null, m[2] ? el('p', { class: 'pl-date', text: m[2] }) : null);
        })));
    }
    var groups = [
      group('Awards & honours', D.awards, function (x) { return [x.title, x.org, x.year]; }),
      group('Memberships', D.memberships, function (x) { return [x.name, x.org, x.since ? 'Since ' + x.since : '']; }),
      group('Academic service', D.service, function (x) { return [x.role, x.org, x.period]; }),
      group('Invited talks', D.talks, function (x) { return [x.title, x.event, x.date]; })
    ].filter(Boolean);
    if (!groups.length) return;
    return section('recognition', 'Recognition', 'Recognition & service', el('div', { class: 'two-col wide reveal' }, groups), { nav: false });
  }

  /* ======================================================================
     SKILLS  +  TEACHING (optional)
     ====================================================================== */
  function buildSkills() {
    if (!has(D.skills)) return;
    var body = el('div', { class: 'skill-grid reveal' }, D.skills.map(function (s) {
      return el('article', { class: 'skill' },
        el('h3', { text: s.name }),
        el('p', { text: s.text }),
        has(s.tools) ? chips(s.tools, 'chips-tools') : null);
    }));
    return section('skills', 'Skills', 'Technical skills', body, { nav: false });
  }
  function buildTeaching() {
    if (!has(D.teaching)) return;
    var body = el('ul', { class: 'patents reveal' }, D.teaching.map(function (c) {
      return el('li', { class: 'patent' },
        el('span', { class: 'patent-no', text: c.code || '' }),
        el('p', { class: 'patent-title', text: c.name }),
        el('span', { class: 'patent-date', text: c.level || '' }));
    }));
    return section('teaching', 'Teaching', 'Courses taught', body, { alt: true });
  }

  /* ======================================================================
     TRAINING  (FDPs + certifications)
     ====================================================================== */
  function buildTraining() {
    function col(title, items) {
      return el('div', null, el('h3', { class: 'minor', text: title }),
        el('ul', { class: 'plain' }, items.map(function (x) {
          return el('li', null, el('p', { class: 'pl-title', text: x.title }), el('p', { class: 'pl-org', text: x.org }), el('p', { class: 'pl-date', text: x.date }));
        })));
    }
    if (!has(D.fdp) && !has(D.certifications)) return;
    var body = el('div', { class: 'two-col wide reveal' },
      has(D.fdp) ? col('Faculty development programmes', D.fdp) : null,
      has(D.certifications) ? col('NPTEL / SWAYAM certifications', D.certifications) : null);
    return section('training', 'Development', 'Continuing education', body, { nav: false, alt: !has(D.teaching) && true });
  }

  /* ======================================================================
     CV BAND + CONTACT
     ====================================================================== */
  function buildCV() {
    if (!has(D.cv)) return null;
    return el('section', { class: 'cv-band', id: 'cv' },
      el('div', { class: 'wrap cv-inner reveal' },
        el('div', null, el('p', { class: 'eyebrow', text: 'Curriculum vitae' }), el('h2', { text: 'Download my CV' })),
        el('div', { class: 'cv-files' }, D.cv.map(function (c) {
          return el('a', { class: 'btn light', href: c.file, download: true }, icon('download'), c.label, c.note ? el('small', { text: c.note }) : null);
        }))));
  }

  function buildContact() {
    var lines = [];
    if (P.email) lines.push(el('p', { class: 'c-line' }, icon('mail'), el('a', { href: 'mailto:' + P.email, text: P.email })));
    if (P.phone) lines.push(el('p', { class: 'c-line' }, icon('phone'), el('a', { href: 'tel:' + P.phone.replace(/\s+/g, ''), text: P.phone })));
    if (P.institution) lines.push(el('p', { class: 'c-line' }, icon('pin'), el('span', { text: [P.department, P.institution, P.location].filter(Boolean).join(', ') })));
    (P.social || []).forEach(function (s) {
      lines.push(el('p', { class: 'c-line' }, icon(s.icon || 'link'), el('a', { href: s.url, target: '_blank', rel: 'noopener', text: s.label })));
    });

    var form = null;
    if (P.email) {
      var name = el('input', { id: 'cf-name', name: 'name', autocomplete: 'name', required: true });
      var msg = el('textarea', { id: 'cf-msg', name: 'message', rows: 5, required: true });
      form = el('form', { class: 'form reveal' },
        el('div', null, el('label', { for: 'cf-name', text: 'Your name' }), name),
        el('div', null, el('label', { for: 'cf-msg', text: 'Message' }), msg),
        el('button', { class: 'btn primary', type: 'submit' }, 'Send message', icon('arrow')),
        el('p', { class: 'small muted', text: 'Opens your email app with the message ready to send.' }));
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var n = name.value.trim(), m = msg.value.trim();
        window.location.href = 'mailto:' + P.email + '?subject=' + encodeURIComponent('Hello from ' + (n || 'your portfolio')) +
          '&body=' + encodeURIComponent(m + (n ? '\n\n— ' + n : ''));
      });
    }
    var body = el('div', { class: 'contact-grid' },
      el('div', { class: 'reveal' }, el('p', { class: 'lead', text: 'For research collaboration, guest lectures or academic queries, please get in touch.' }), lines),
      form);
    return section('contact', 'Contact', 'Let’s talk', body);
  }

  /* ======================================================================
     NAV + FOOTER
     ====================================================================== */
  function buildNav() {
    var links = el('nav', { class: 'nav-links', id: 'navlinks', 'aria-label': 'Sections' },
      navItems.map(function (n) { return el('a', { href: '#' + n.id, 'data-id': n.id, text: n.label }); }));
    var theme = el('button', { class: 'icon-btn', type: 'button', id: 'themeToggle', 'aria-label': 'Switch light or dark theme', title: 'Light / dark' },
      el('span', { class: 'ico-sun' }, icon('sun')), el('span', { class: 'ico-moon' }, icon('moon')));
    var burger = el('button', { class: 'icon-btn burger', type: 'button', id: 'burger', 'aria-label': 'Open menu', 'aria-expanded': 'false', 'aria-controls': 'navlinks' },
      el('span', { class: 'ico-open' }, icon('menu')), el('span', { class: 'ico-close' }, icon('close')));
    return el('div', { class: 'nav', id: 'nav' },
      el('div', { class: 'wrap nav-inner' },
        el('a', { class: 'brand', href: '#home' }, el('span', { class: 'mono', text: P.initials || 'K' }), el('span', { class: 'brand-name', text: P.name || '' })),
        links, el('div', { class: 'nav-tools' }, theme, burger)));
  }
  function buildFooter() {
    return el('footer', { class: 'foot' },
      el('div', { class: 'wrap foot-inner' },
        el('p', { text: '© ' + NOW.getFullYear() + ' ' + (P.name || '') }),
        el('p', { class: 'muted', text: [P.title, P.institution].filter(Boolean).join(' · ') }),
        el('a', { href: '#home', class: 'to-top' }, 'Back to top', icon('up'))));
  }

  /* ======================================================================
     ASSEMBLE
     ====================================================================== */
  var hero = buildHero();
  buildAbout(); buildResearch(); buildPublications(); buildPatents();
  buildExperience(); buildEducation(); buildProjects(); buildRecognition(); buildSkills(); buildTeaching(); buildTraining();
  var cv = buildCV();
  buildContact();

  app.appendChild(buildNav());
  var main = el('main', null, hero);
  sections.forEach(function (s) {
    if (s.id === 'contact' && cv) main.appendChild(cv);
    main.appendChild(s);
  });
  app.appendChild(main);
  app.appendChild(buildFooter());
  if (previewing) app.appendChild(el('div', { class: 'preview-badge', text: 'Preview · not saved yet' }));

  /* ======================================================================
     BEHAVIOUR: theme, menu, smooth scroll, scroll-spy, reveal
     ====================================================================== */
  var root = document.documentElement, nav = document.getElementById('nav'), burgerBtn = document.getElementById('burger');

  document.getElementById('themeToggle').addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') === 'dark';
    var next = dark ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('pf-theme', next); } catch (e) {}
  });

  function closeMenu() { nav.classList.remove('open'); burgerBtn.setAttribute('aria-expanded', 'false'); }
  burgerBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burgerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href').slice(1), target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  });

  window.addEventListener('scroll', function () { nav.classList.toggle('scrolled', window.scrollY > 8); }, { passive: true });
  nav.classList.toggle('scrolled', window.scrollY > 8);

  if ('IntersectionObserver' in window) {
    var linkMap = {};
    document.querySelectorAll('.nav-links a').forEach(function (a) { linkMap[a.getAttribute('data-id')] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting || !linkMap[en.target.id]) return;
        Object.keys(linkMap).forEach(function (k) { linkMap[k].classList.toggle('active', k === en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('section[id]').forEach(function (s) { spy.observe(s); });

    var rv = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });
    document.querySelectorAll('.reveal').forEach(function (n) { rv.observe(n); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (n) { n.classList.add('in'); });
  }

  /* jump to a #section if the link had one */
  if (location.hash) {
    var t = document.getElementById(location.hash.slice(1));
    if (t) setTimeout(function () { t.scrollIntoView(); }, 60);
  }
})();
