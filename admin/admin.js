/* Portfolio admin editor.
   Edits the same data as data/data.js through forms, then either downloads the
   new data.js or commits it (plus an optional new CV / photo) to GitHub. */
(function () {
  'use strict';

  var SRC = window.PORTFOLIO;
  if (!SRC) { document.getElementById('panel').textContent = 'Could not load ../data/data.js'; return; }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  var state = clone(SRC);
  var baseline = JSON.stringify(SRC);
  var dirty = false;
  var pending = { photo: null, cv: null };   // files chosen but not yet uploaded
  var uid = 0, active = 'connect';

  /* ---------- helpers ---------- */
  function el(tag, attrs) {
    var n = document.createElement(tag), k, v;
    if (attrs) for (k in attrs) {
      v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v;
      else if (k === 'class') n.className = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) add(n, arguments[i]);
    return n;
  }
  function add(n, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(n, x); }); return; }
    n.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  }
  var $status = document.getElementById('status'), $toast = document.getElementById('toast'), toastT;
  function setStatus(text, cls) { $status.textContent = text; $status.className = 'status' + (cls ? ' ' + cls : ''); }
  function toast(msg, isErr) {
    $toast.textContent = msg; $toast.className = 'toast' + (isErr ? ' err' : ''); $toast.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { $toast.hidden = true; }, isErr ? 9000 : 4500);
  }
  var draftT;
  function touch() {
    dirty = true; setStatus('Unsaved changes', 'dirty');
    clearTimeout(draftT);
    draftT = setTimeout(function () { try { localStorage.setItem('pf-admin-draft', JSON.stringify(state)); } catch (e) {} }, 400);
  }
  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- field + list renderers ---------- */
  function fieldEl(obj, f) {
    var id = 'f' + (uid++), inp;
    var wide = f.type === 'textarea' || f.type === 'lines' || f.wide;
    var wrap = el('div', { class: 'field' + (wide ? ' wide' : '') }, el('label', { for: id, text: f.label }));
    if (f.type === 'textarea' || f.type === 'lines') {
      inp = el('textarea', { id: id, rows: f.rows || (f.type === 'lines' ? 4 : 3) });
      inp.value = f.type === 'lines' ? (obj[f.k] || []).join('\n') : (obj[f.k] || '');
      inp.addEventListener('input', function () {
        obj[f.k] = f.type === 'lines'
          ? inp.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean)
          : inp.value;
        if (!f.cfg) touch();
      });
    } else if (f.type === 'select') {
      inp = el('select', { id: id }, f.options.map(function (o) { return el('option', { value: o[0], text: o[1] }); }));
      inp.value = obj[f.k] == null ? '' : obj[f.k];
      inp.addEventListener('input', function () { obj[f.k] = inp.value; if (!f.cfg) touch(); });
    } else {
      inp = el('input', { id: id, type: f.type === 'number' ? 'number' : 'text', placeholder: f.placeholder || '' });
      inp.value = obj[f.k] == null ? '' : obj[f.k];
      inp.addEventListener('input', function () { obj[f.k] = f.type === 'number' && inp.value !== '' ? Number(inp.value) : inp.value; if (!f.cfg) touch(); });
    }
    wrap.appendChild(inp);
    if (f.hint) wrap.appendChild(el('span', { class: 'hint', text: f.hint }));
    return wrap;
  }

  function fieldsEl(obj, fields) {
    var g = el('div', { class: 'grid' });
    fields.forEach(function (f) {
      if (f.type === 'list') { g.appendChild(listEl(obj, f)); } else g.appendChild(fieldEl(obj, f));
    });
    return g;
  }

  function listEl(obj, spec) {
    if (!Array.isArray(obj[spec.k])) obj[spec.k] = [];
    var arr = obj[spec.k];
    var host = el('div', { class: 'field wide' });
    function draw(openIdx) {
      host.textContent = '';
      host.appendChild(el('div', { class: 'list-head' },
        el('h3', { text: spec.label + ' (' + arr.length + ')' }),
        el('button', { class: 'btn small', type: 'button', text: '+ Add ' + spec.noun, onclick: null })));
      host.lastChild.lastChild.addEventListener('click', function () {
        arr.push(clone(spec.blank)); touch(); draw(arr.length - 1);
      });
      if (spec.hint) host.appendChild(el('p', { class: 'hint', text: spec.hint }));
      arr.forEach(function (it, i) {
        var lbl = el('span', { class: 'lbl' });
        function relabel() {
          var main = spec.itemLabel(it) || '(new ' + spec.noun + ')', sub = spec.itemSub ? spec.itemSub(it) : '';
          lbl.textContent = main; if (sub) lbl.appendChild(el('small', { text: sub }));
        }
        relabel();
        function act(text, title, fn, cls) {
          var b = el('button', { class: 'btn small' + (cls ? ' ' + cls : ''), type: 'button', text: text, title: title });
          b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fn(); });
          return b;
        }
        var acts = el('span', { class: 'acts' },
          act('↑', 'Move up', function () { if (i > 0) { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); touch(); draw(i - 1); } }),
          act('↓', 'Move down', function () { if (i < arr.length - 1) { arr.splice(i + 1, 0, arr.splice(i, 1)[0]); touch(); draw(i + 1); } }),
          act('Delete', 'Delete', function () {
            if (confirm('Delete this ' + spec.noun + '?')) { arr.splice(i, 1); touch(); draw(); }
          }, 'danger'));
        var body = el('div', { class: 'body' }, fieldsEl(it, spec.fields));
        body.addEventListener('input', function () { relabel(); touch(); });
        body.addEventListener('change', function () { relabel(); touch(); });
        var d = el('details', { class: 'item' }, el('summary', null, lbl, acts), body);
        if (i === openIdx) d.open = true;
        host.appendChild(d);
        if (i === openIdx) setTimeout(function () { d.scrollIntoView({ block: 'nearest' }); }, 0);
      });
      if (!arr.length) host.appendChild(el('p', { class: 'hint', text: 'Nothing here yet. This section stays hidden on the website until you add an item.' }));
    }
    draw();
    return host;
  }

  /* ---------- section definitions ---------- */
  var T = function (k, label, extra) { var o = { k: k, label: label, type: 'text' }; for (var x in extra) o[x] = extra[x]; return o; };
  var TA = function (k, label, extra) { var o = T(k, label, extra); o.type = 'textarea'; return o; };
  var LN = function (k, label, extra) { var o = T(k, label, extra); o.type = 'lines'; return o; };

  var TYPES = [['journal', 'Journal'], ['conference', 'Conference'], ['chapter', 'Book chapter']];
  var ICONS = [['link', 'Generic link'], ['linkedin', 'LinkedIn'], ['github', 'GitHub'], ['scholar', 'Google Scholar'], ['orcid', 'ORCID']];
  var AUTO = [['', 'I will type the number'], ['publications', 'Count my publications'], ['patents', 'Count my patents'], ['fdp', 'Count my FDPs'], ['projects', 'Count my projects'], ['awards', 'Count my awards'], ['memberships', 'Count my memberships']];
  var DATE_HINT = 'Format: YYYY-MM-DD, for example 2026-08-18';

  var SECTIONS = [
    { id: 'connect', title: 'Connect to GitHub', render: renderConnect },
    { id: 'site', title: 'Website basics', obj: 'site', intro: 'Shown in the browser tab and in Google search results.', fields: [
      T('title', 'Page title', { wide: true }), TA('description', 'Short description', { hint: 'One or two sentences.' })] },
    { id: 'person', title: 'Profile & contact', obj: 'person', intro: 'The home screen and the contact section.', render: renderPerson, fields: [
      T('name', 'Full name'), T('initials', 'Initials', { hint: 'Small logo at top-left, 2 letters.' }),
      T('title', 'Designation'), T('department', 'Department'), T('institution', 'Institution'), T('location', 'Location'),
      T('email', 'Email'), T('phone', 'Phone (leave empty to keep private)'),
      TA('tagline', 'Tagline under your name', { rows: 3 }),
      LN('interests', 'Interest tags (one per line)'),
      LN('authorAliases', 'Your name as written in author lists (one per line)', { hint: 'These spellings are shown in bold in publications.' }),
      { k: 'social', type: 'list', label: 'Profile links', noun: 'link', hint: 'Add your research IDs here: Google Scholar, ORCID, Scopus, Vidwan, ResearchGate.', blank: { label: '', url: '', icon: 'link' },
        itemLabel: function (x) { return x.label; }, itemSub: function (x) { return x.url; },
        fields: [T('label', 'Label'), T('url', 'Web address (https://…)'), { k: 'icon', label: 'Icon', type: 'select', options: ICONS }] }] },
    { id: 'stats', title: 'Home-screen numbers', intro: 'The four figures under your photo.', fields: [
      { k: 'stats', type: 'list', label: 'Numbers', noun: 'number', blank: { label: '', auto: '', value: '' },
        itemLabel: function (x) { return x.label; }, itemSub: function (x) { return x.auto ? 'auto: ' + x.auto : x.value; },
        fields: [T('label', 'Caption'), { k: 'auto', label: 'Where does the number come from?', type: 'select', options: AUTO },
          T('value', 'Your own number (used only if not counting)', { placeholder: '12+' })] }] },
    { id: 'about', title: 'About', obj: 'about', fields: [
      { k: 'paragraphs', type: 'lines', label: 'Profile paragraphs (one paragraph per line)', rows: 6, wide: true },
      TA('objective', 'Professional objective (shown as a quote)', { rows: 4 }),
      LN('strengths', 'Personal strengths (one per line)'),
      { k: 'facts', type: 'list', label: 'Quick facts', noun: 'fact', blank: { label: '', value: '' },
        itemLabel: function (x) { return x.label; }, itemSub: function (x) { return x.value; },
        fields: [T('label', 'Label'), T('value', 'Value')] }] },
    { id: 'research', title: 'Research', obj: 'research', fields: [
      T('heading', 'Section heading'), T('thesisTitle', 'Thesis title'),
      { k: 'paragraphs', type: 'lines', label: 'Paragraphs (one per line)', rows: 6, wide: true },
      LN('methods', 'Methods (one per line)'), LN('datasets', 'Evaluated on (one per line)')] },
    { id: 'publications', title: 'Publications', intro: 'Order does not matter; the website sorts newest first.', fields: [
      { k: 'publications', type: 'list', label: 'Publications', noun: 'publication',
        blank: { type: 'journal', year: new Date().getFullYear(), title: '', authors: '', venue: '', details: '' },
        itemLabel: function (x) { return x.title; }, itemSub: function (x) { return x.year + ' · ' + x.type; },
        fields: [{ k: 'type', label: 'Type', type: 'select', options: TYPES }, T('year', 'Year', { type: 'number' }),
          TA('title', 'Title', { rows: 2 }), TA('authors', 'Authors', { rows: 2, hint: 'Separate with commas.' }),
          T('venue', 'Journal / conference name', { wide: true }), T('details', 'Extra details (volume, pages, date, place) optional', { wide: true })] }] },
    { id: 'metrics', title: 'Research metrics', obj: 'metrics', intro: 'Shown above your publication list. Empty values stay hidden.', fields: [
      T('note', 'Source and date', { placeholder: 'Google Scholar, December 2026', wide: true }),
      { k: 'items', type: 'list', label: 'Metrics', noun: 'metric', blank: { label: '', value: '' },
        itemLabel: function (x) { return x.label; }, itemSub: function (x) { return x.value; },
        fields: [T('label', 'Name'), T('value', 'Value', { placeholder: '120' })] }] },
    { id: 'projects', title: 'Funded projects', intro: 'Research grants and consultancy. The section appears on the website once you add one.', fields: [
      { k: 'projects', type: 'list', label: 'Projects', noun: 'project',
        blank: { title: '', agency: '', role: '', amount: '', period: '', status: 'Ongoing' },
        itemLabel: function (x) { return x.title; }, itemSub: function (x) { return x.status; },
        fields: [TA('title', 'Project title', { rows: 2 }), T('agency', 'Funding agency / company'),
          T('role', 'Your role', { placeholder: 'Principal Investigator' }), T('amount', 'Amount (optional)', { placeholder: '₹5.0 lakh' }),
          T('period', 'Period', { placeholder: '2026–2028' }),
          { k: 'status', label: 'Status', type: 'select', options: [['Ongoing', 'Ongoing'], ['Completed', 'Completed'], ['Submitted', 'Submitted']] }] }] },
    { id: 'recognition', title: 'Recognition & service', intro: 'Awards, memberships, reviewer and committee roles, invited talks. Each group appears once it has an item.', fields: [
      { k: 'awards', type: 'list', label: 'Awards & honours', noun: 'award', blank: { title: '', org: '', year: '' },
        itemLabel: function (x) { return x.title; }, itemSub: function (x) { return x.year; },
        fields: [T('title', 'Award'), T('org', 'Awarded by'), T('year', 'Year')] },
      { k: 'memberships', type: 'list', label: 'Professional memberships', noun: 'membership', blank: { name: '', org: '', since: '' },
        itemLabel: function (x) { return x.name; }, itemSub: function (x) { return x.org; },
        fields: [T('name', 'Membership type'), T('org', 'Body', { placeholder: 'IEEE / IETE / ISTE' }), T('since', 'Since (year)')] },
      { k: 'service', type: 'list', label: 'Academic service', noun: 'role', blank: { role: '', org: '', period: '' },
        itemLabel: function (x) { return x.role; }, itemSub: function (x) { return x.org; },
        fields: [T('role', 'Role', { placeholder: 'Reviewer / NBA coordinator / Convener' }), T('org', 'Journal / committee / event'), T('period', 'Period')] },
      { k: 'talks', type: 'list', label: 'Invited talks', noun: 'talk', blank: { title: '', event: '', date: '' },
        itemLabel: function (x) { return x.title; }, itemSub: function (x) { return x.date; },
        fields: [T('title', 'Talk title'), T('event', 'Event / institution'), T('date', 'Date')] }] },
    { id: 'patents', title: 'Patents', fields: [
      { k: 'patents', type: 'list', label: 'Patent publications', noun: 'patent', blank: { title: '', date: '' },
        itemLabel: function (x) { return x.title; }, itemSub: function (x) { return x.date; },
        fields: [TA('title', 'Title', { rows: 2 }), T('date', 'Publication date', { hint: DATE_HINT, placeholder: '2026-08-18' })] }] },
    { id: 'experience', title: 'Experience', fields: [
      { k: 'experience', type: 'list', label: 'Positions', noun: 'position',
        blank: { role: '', org: '', from: '', to: '', duration: '', note: '' },
        itemLabel: function (x) { return x.role; }, itemSub: function (x) { return x.org; },
        fields: [T('role', 'Designation'), T('org', 'Organisation'),
          T('from', 'From', { hint: DATE_HINT, placeholder: '2024-10-03' }),
          T('to', 'To', { hint: 'Leave empty if you still work here (shows "Present").' }),
          T('duration', 'Duration override (optional)', { hint: 'Normally worked out automatically.' }),
          TA('note', 'Short note (optional)', { rows: 2 })] }] },
    { id: 'education', title: 'Education', fields: [
      { k: 'education', type: 'list', label: 'Qualifications', noun: 'qualification',
        blank: { degree: '', field: '', institution: '', year: '', result: '' },
        itemLabel: function (x) { return x.degree + ' ' + x.field; }, itemSub: function (x) { return x.year; },
        fields: [T('degree', 'Degree'), T('field', 'Specialisation'), T('institution', 'Institution', { wide: true }),
          T('year', 'Year', { placeholder: 'April 2018' }), T('result', 'Result (optional)', { placeholder: '7.3 CGPA' })] }] },
    { id: 'skills', title: 'Skills', fields: [
      { k: 'skills', type: 'list', label: 'Skill groups', noun: 'skill',
        blank: { name: '', text: '', tools: [] },
        itemLabel: function (x) { return x.name; },
        fields: [T('name', 'Skill area'), TA('text', 'Short description', { rows: 3 }), LN('tools', 'Tools (one per line)')] }] },
    { id: 'training', title: 'FDPs & certificates', fields: [
      { k: 'fdp', type: 'list', label: 'Faculty development programmes', noun: 'FDP', blank: { title: '', org: '', date: '' },
        itemLabel: function (x) { return x.title; }, itemSub: function (x) { return x.date; },
        fields: [TA('title', 'Title', { rows: 2 }), T('org', 'Organiser / venue'), T('date', 'Dates (free text)')] },
      { k: 'certifications', type: 'list', label: 'NPTEL / SWAYAM certifications', noun: 'certificate', blank: { title: '', org: '', date: '' },
        itemLabel: function (x) { return x.title; }, itemSub: function (x) { return x.date; },
        fields: [T('title', 'Course'), T('org', 'Provider'), T('date', 'Dates (free text)')] }] },
    { id: 'teaching', title: 'Teaching (optional)', intro: 'Add courses and a "Courses taught" section appears on the website.', fields: [
      { k: 'teaching', type: 'list', label: 'Courses', noun: 'course', blank: { code: '', name: '', level: '' },
        itemLabel: function (x) { return (x.code ? x.code + ' · ' : '') + x.name; },
        fields: [T('code', 'Course code'), T('name', 'Course name'), T('level', 'Programme', { placeholder: 'B.E. ECE' })] }] },
    { id: 'cv', title: 'CV & photo', render: renderFiles }
  ];

  /* ---------- custom panels ---------- */
  var cfg = loadCfg();
  function loadCfg() {
    var c = { owner: 'rajmohan-kalyanasundaram', repo: 'portfolio', branch: 'main', token: '', remember: false };
    try {
      var s = JSON.parse(localStorage.getItem('pf-admin-cfg') || '{}');
      for (var k in s) if (k in c) c[k] = s[k];
      var t = localStorage.getItem('pf-admin-token');
      if (t) { c.token = t; c.remember = true; } else { c.token = sessionStorage.getItem('pf-admin-token') || ''; }
    } catch (e) {}
    return c;
  }
  function saveCfg() {
    try {
      localStorage.setItem('pf-admin-cfg', JSON.stringify({ owner: cfg.owner, repo: cfg.repo, branch: cfg.branch }));
      localStorage.removeItem('pf-admin-token'); sessionStorage.removeItem('pf-admin-token');
      if (cfg.token) (cfg.remember ? localStorage : sessionStorage).setItem('pf-admin-token', cfg.token);
    } catch (e) {}
  }

  function renderConnect(panel) {
    panel.appendChild(el('p', { class: 'intro', text: 'One-time setup so this page can save changes to your website. Nothing is sent anywhere except GitHub.' }));
    panel.appendChild(el('ol', { class: 'steps' },
      el('li', null, 'Sign in to GitHub → click your photo → ', el('b', { text: 'Settings' }), ' → ', el('b', { text: 'Developer settings' }), ' → ', el('b', { text: 'Personal access tokens' }), ' → ', el('b', { text: 'Fine-grained tokens' }), ' → ', el('b', { text: 'Generate new token' }), '.'),
      el('li', null, 'Name: ', el('code', { text: 'portfolio-admin' }), '. Expiration: 90 days (you can make a new one later).'),
      el('li', null, 'Repository access: ', el('b', { text: 'Only select repositories' }), ' → choose ', el('code', { text: 'portfolio' }), '.'),
      el('li', null, 'Permissions → Repository permissions → ', el('b', { text: 'Contents' }), ' → ', el('b', { text: 'Read and write' }), '.'),
      el('li', null, 'Click Generate token, copy it (starts with ', el('code', { text: 'github_pat_' }), ') and paste it below.')));
    var g = el('div', { class: 'grid' });
    var bind = function (k, label, type, hint) {
      var f = { k: k, label: label, type: 'text', hint: hint, cfg: true };
      var w = fieldEl(cfg, f), i = w.querySelector('input');
      if (type) i.type = type;
      i.autocomplete = 'off';
      i.addEventListener('input', saveCfg);
      return w;
    };
    g.appendChild(bind('owner', 'GitHub username'));
    g.appendChild(bind('repo', 'Repository name'));
    g.appendChild(bind('branch', 'Branch', null, 'Normally main.'));
    g.appendChild(bind('token', 'Access token', 'password', 'Never share this token. Anyone with it can change your website.'));
    panel.appendChild(g);
    var rem = el('input', { type: 'checkbox', id: 'rem' });
    rem.checked = !!cfg.remember;
    rem.addEventListener('change', function () { cfg.remember = rem.checked; saveCfg(); });
    panel.appendChild(el('p', { class: 'row-actions' }, rem, el('label', { for: 'rem', text: 'Remember the token on this device (leave unticked on a shared computer)' })));
    var test = el('button', { class: 'btn', type: 'button', text: 'Test connection' });
    test.addEventListener('click', function () {
      saveCfg(); test.disabled = true;
      gh('GET', '/repos/' + cfg.owner + '/' + cfg.repo).then(function (r) {
        if (r.ok) return r.json().then(function (j) { toast('Connected to ' + j.full_name + (j.permissions && j.permissions.push === false ? '\nBut this token cannot write. Check the Contents permission.' : '. You can now save changes.'), j.permissions && j.permissions.push === false); });
        throw ghError(r.status);
      }).catch(function (e) { toast(e.message, true); }).then(function () { test.disabled = false; });
    });
    panel.appendChild(el('div', { class: 'row-actions' }, test));
    panel.appendChild(el('p', { class: 'note', text: 'Without a token you can still edit, preview, and use "Download data.js". Then upload that file to the data/ folder of your repository by hand.' }));
  }

  function renderPerson(panel, sec) {
    panel.appendChild(fieldsEl(state[sec.obj], sec.fields));
  }

  function renderFiles(panel) {
    panel.appendChild(el('p', { class: 'intro', text: 'Choose a new file here. It is uploaded when you press "Save to GitHub".' }));
    // CV
    var cvEntry = (state.cv && state.cv[0]) || null;
    var cvName = el('span', { class: 'hint', text: pending.cv ? 'Selected: ' + pending.cv.file.name + ' (will replace the current CV)' : 'Current file: ' + (cvEntry ? cvEntry.file : 'none') });
    var cvIn = el('input', { type: 'file', accept: 'application/pdf,.pdf' });
    cvIn.addEventListener('change', function () {
      var f = cvIn.files[0]; if (!f) return;
      if (!/\.pdf$/i.test(f.name)) { toast('Please choose a PDF file.', true); cvIn.value = ''; return; }
      if (!state.cv || !state.cv.length) state.cv = [{ label: 'Curriculum vitae', file: 'assets/resume/Dr_K_Rajmohan_CV.pdf', note: '' }];
      pending.cv = { path: state.cv[0].file, file: f }; touch();
      cvName.textContent = 'Selected: ' + f.name + ' (will replace ' + state.cv[0].file + ')';
    });
    panel.appendChild(el('h3', { text: 'CV (PDF)' }));
    panel.appendChild(el('div', { class: 'file-row' }, cvIn, cvName));
    panel.appendChild(el('div', { class: 'grid' }, state.cv && state.cv.length ? [fieldEl(state.cv[0], T('label', 'Button text')), fieldEl(state.cv[0], T('note', 'Small note, e.g. "PDF · Updated March 2027"'))] : null));
    panel.appendChild(el('p', { class: 'note', text: 'Tip: your resume is a Word file, so use File → Save as PDF in Word first, then choose the PDF here.' }));
    // photo
    panel.appendChild(el('h3', { text: 'Profile photo' }));
    var img = el('img', { src: '../' + (state.person.photo || ''), alt: 'Current photo' });
    var phName = el('span', { class: 'hint', text: 'Current file: ' + state.person.photo + '. Best: a portrait photo (4:5), JPG or PNG, under 2 MB.' });
    var phIn = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp' });
    phIn.addEventListener('change', function () {
      var f = phIn.files[0]; if (!f) return;
      var ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace('jpeg', 'jpg');
      if (['jpg', 'png', 'webp'].indexOf(ext) < 0) { toast('Please choose a JPG, PNG or WebP image.', true); phIn.value = ''; return; }
      var path = 'assets/img/profile.' + ext;
      pending.photo = { path: path, file: f };
      state.person.photo = path; touch();
      img.src = URL.createObjectURL(f);
      phName.textContent = 'Selected: ' + f.name + (f.size > 2e6 ? ' (large file; consider shrinking it)' : '') + '. Will be saved as ' + path + '.';
    });
    panel.appendChild(el('div', { class: 'file-row' }, img, el('div', null, phIn, el('br'), phName)));
  }

  /* ---------- tabs / panel ---------- */
  var $tabs = document.getElementById('tabs'), $panel = document.getElementById('panel');
  function show(id) {
    active = id;
    Array.prototype.forEach.call($tabs.children, function (b) { b.classList.toggle('active', b.getAttribute('data-id') === id); });
    var sec = SECTIONS.filter(function (s) { return s.id === id; })[0];
    $panel.textContent = '';
    $panel.appendChild(el('h2', { text: sec.title }));
    if (sec.render) {
      if (sec.intro) $panel.appendChild(el('p', { class: 'intro', text: sec.intro }));
      sec.render($panel, sec);
    } else {
      if (sec.intro) $panel.appendChild(el('p', { class: 'intro', text: sec.intro }));
      var obj = sec.obj ? state[sec.obj] : state;
      if (sec.obj && !obj) obj = state[sec.obj] = {};
      $panel.appendChild(fieldsEl(obj, sec.fields));
    }
    window.scrollTo(0, 0);
  }
  SECTIONS.forEach(function (s) {
    var b = el('button', { type: 'button', 'data-id': s.id, text: s.title });
    b.addEventListener('click', function () { show(s.id); });
    $tabs.appendChild(b);
  });

  /* ---------- validate + build output ---------- */
  var DATE_RX = /^\d{4}-\d{2}(-\d{2})?$/;
  function validate(d) {
    var errs = [];
    if (!d.person || !d.person.name) errs.push('Profile: name is empty.');
    if (d.person && d.person.email && !/^\S+@\S+\.\S+$/.test(d.person.email)) errs.push('Profile: email looks wrong.');
    (d.publications || []).forEach(function (p, i) {
      var n = 'Publication ' + (i + 1) + (p.title ? ' ("' + p.title.slice(0, 30) + '…")' : '');
      if (!p.title) errs.push(n + ': title is empty.');
      if (!(p.year >= 1900 && p.year <= 2100)) errs.push(n + ': year must be like 2026.');
    });
    (d.patents || []).forEach(function (p, i) {
      if (!p.title) errs.push('Patent ' + (i + 1) + ': title is empty.');
      if (!DATE_RX.test(p.date || '')) errs.push('Patent ' + (i + 1) + ': date must be YYYY-MM-DD.');
    });
    (d.experience || []).forEach(function (x, i) {
      if (!DATE_RX.test(x.from || '')) errs.push('Experience ' + (i + 1) + ': "From" must be YYYY-MM-DD.');
      if (x.to && !DATE_RX.test(x.to)) errs.push('Experience ' + (i + 1) + ': "To" must be YYYY-MM-DD or empty.');
    });
    (d.stats || []).forEach(function (s, i) { if (!s.auto && !s.value) errs.push('Number ' + (i + 1) + ': type a number or choose a count.'); });
    return errs;
  }
  function build() {
    var d = clone(state);
    d.stats = (d.stats || []).map(function (s) { var o = { label: s.label }; if (s.auto) o.auto = s.auto; else o.value = s.value || ''; return o; });
    (d.experience || []).forEach(function (x) { x.to = x.to ? x.to : null; if (!x.duration) delete x.duration; if (!x.note) delete x.note; });
    (d.publications || []).forEach(function (p) { p.year = Number(p.year); if (!p.details) delete p.details; });
    (d.education || []).forEach(function (e) { if (!e.result) delete e.result; });
    (d.cv || []).forEach(function (c) { if (!c.note) delete c.note; });
    return d;
  }
  function dataJs(d) {
    return '/* PORTFOLIO DATA. Saved by the admin page on ' + new Date().toISOString().slice(0, 10) + '.\n' +
      '   You can still edit this file by hand: change only text inside "quotes" and keep commas and brackets. */\n\n' +
      'window.PORTFOLIO = ' + JSON.stringify(d, null, 2) + ';\n';
  }

  /* ---------- GitHub ---------- */
  function gh(method, path, body) {
    return fetch('https://api.github.com' + path, {
      method: method,
      headers: { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + cfg.token, 'X-GitHub-Api-Version': '2022-11-28' },
      body: body ? JSON.stringify(body) : undefined
    });
  }
  function ghError(status) {
    if (status === 401) return new Error('GitHub rejected the token (expired or mistyped). Make a new one in the "Connect to GitHub" tab.');
    if (status === 403) return new Error('The token is not allowed to do this. Check that it has Contents: Read and write for this repository.');
    if (status === 404) return new Error('Repository or file not found. Check the username, repository name and branch, and that the token can access this repository.');
    if (status === 409 || status === 422) return new Error('GitHub says the file changed meanwhile (error ' + status + '). Press Save again.');
    return new Error('GitHub returned error ' + status + '.');
  }
  function toB64(buf) {
    var b = new Uint8Array(buf), s = '', C = 0x8000;
    for (var i = 0; i < b.length; i += C) s += String.fromCharCode.apply(null, b.subarray(i, i + C));
    return btoa(s);
  }
  function putFile(path, buf, message) {
    var url = '/repos/' + cfg.owner + '/' + cfg.repo + '/contents/' + path.split('/').map(encodeURIComponent).join('/');
    return gh('GET', url + '?ref=' + encodeURIComponent(cfg.branch)).then(function (g) {
      if (g.status === 200) return g.json().then(function (j) { return j.sha; });
      if (g.status === 404) return undefined;
      throw ghError(g.status);
    }).then(function (sha) {
      return gh('PUT', url, { message: message, content: toB64(buf), branch: cfg.branch, sha: sha }).then(function (r) {
        if (!r.ok) throw ghError(r.status);
      });
    });
  }

  var saving = false;
  function save() {
    if (saving) return;
    var d = build(), errs = validate(d);
    if (errs.length) { toast('Please fix these first:\n• ' + errs.slice(0, 6).join('\n• '), true); setStatus('Fix the problems and try again', 'err'); return; }
    if (!cfg.token) { toast('Add your GitHub token in the "Connect to GitHub" tab first, or use "Download data.js".', true); show('connect'); return; }
    saving = true; var btn = document.getElementById('btnSave'); btn.disabled = true; setStatus('Saving…');
    var chain = Promise.resolve(), stamp = new Date().toISOString().slice(0, 10);
    if (pending.cv) chain = chain.then(function () { setStatus('Uploading CV…'); return pending.cv.file.arrayBuffer().then(function (b) { return putFile(pending.cv.path, b, 'Update CV (' + stamp + ')'); }); });
    if (pending.photo) chain = chain.then(function () { setStatus('Uploading photo…'); return pending.photo.file.arrayBuffer().then(function (b) { return putFile(pending.photo.path, b, 'Update profile photo (' + stamp + ')'); }); });
    chain = chain.then(function () { setStatus('Saving data…'); return putFile('data/data.js', new TextEncoder().encode(dataJs(d)).buffer, 'Update portfolio data via admin (' + stamp + ')'); });
    chain.then(function () {
      dirty = false; pending = { photo: null, cv: null }; baseline = JSON.stringify(d);
      try { localStorage.removeItem('pf-admin-draft'); } catch (e) {}
      setStatus('Saved. The live site updates in 1–2 minutes.', 'ok');
      toast('Saved to GitHub. Your website refreshes in about 1–2 minutes.');
    }).catch(function (e) {
      setStatus('Not saved', 'err');
      toast((e && e.message && !/Failed to fetch/i.test(e.message) ? e.message : 'Could not reach GitHub. Check your internet connection.'), true);
    }).then(function () { saving = false; btn.disabled = false; });
  }

  /* ---------- toolbar ---------- */
  document.getElementById('btnSave').addEventListener('click', save);
  document.getElementById('btnDownload').addEventListener('click', function () {
    var d = build(), errs = validate(d);
    if (errs.length) { toast('Please fix these first:\n• ' + errs.slice(0, 6).join('\n• '), true); return; }
    var a = el('a', { href: URL.createObjectURL(new Blob([dataJs(d)], { type: 'text/javascript' })), download: 'data.js' });
    document.body.appendChild(a); a.click(); a.remove();
    toast('Downloaded data.js. Upload it to the data/ folder of your repository.');
  });
  document.getElementById('btnPreview').addEventListener('click', function () {
    try { localStorage.setItem('pf-preview-data', JSON.stringify(build())); } catch (e) { toast('Preview is blocked in this browser.', true); return; }
    window.open('../index.html?preview=1', 'pf-preview');
  });

  /* ---------- start ---------- */
  try {
    var draft = localStorage.getItem('pf-admin-draft');
    if (draft && draft !== JSON.stringify(state) && confirm('You have unsaved changes from last time. Restore them?')) {
      state = JSON.parse(draft); dirty = true; setStatus('Unsaved changes (restored draft)', 'dirty');
    } else if (draft) { localStorage.removeItem('pf-admin-draft'); }
  } catch (e) {}
  show(cfg.token ? 'person' : 'connect');
})();
