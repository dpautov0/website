/* engine.js — the one engine behind every course site (ECE 340, ECE 342, PHYS 435): sidebar, home page, lessons,
   problem cards, progress, theme, and the phone tab bar. Each site describes itself in COURSE.meta (name, storage key,
   home text, extra routes) and registers its units with C.unit; nothing site-specific lives here. */
(function () {
  'use strict';

  // ---------------------------------------------------------------- storage
  const META = () => (window.COURSE && COURSE.meta) || {};
  const KEY = () => `${META().key || 'course'}.trainer.v1`;
  const Store = {
    s: { done: {}, gen: {}, last: null },
    load() { try { const raw = localStorage.getItem(KEY()); if (raw) this.s = Object.assign(this.s, JSON.parse(raw)); } catch (e) { /* private mode */ } },
    save() { try { localStorage.setItem(KEY(), JSON.stringify(this.s)); } catch (e) { /* ignore */ } },
    isDone(id) { return !!this.s.done[id]; },
    markDone(id) { this.s.done[id] = 1; this.save(); },
    gen(id) { return this.s.gen[id] || 0; },
    incGen(id) { this.s.gen[id] = (this.s.gen[id] || 0) + 1; this.save(); },
    setLast(id) { this.s.last = id; this.save(); },
    reset() { this.s = { done: {}, gen: {}, last: null }; this.save(); },
  };

  // ---------------------------------------------------------------- markdown
  // every site's TeX shorthands in one table (a site can add more in COURSE.meta.macros)
  const MACROS = {
    '\\pl': '\\mathbin{\\|}', '\\VTH': 'V_{\\mathrm{TH}}', '\\RTH': 'R_{\\mathrm{TH}}', '\\IN': 'I_{\\mathrm{N}}', '\\RN': 'R_{\\mathrm{N}}',
    '\\Vov': 'V_{ov}', '\\kO': '\\,\\text{k}\\Omega', '\\Ohm': '\\,\\Omega', '\\WL': '\\tfrac{W}{L}',
    '\\vb': '\\mathbf{#1}', '\\uv': '\\hat{\\mathbf{#1}}', '\\ep': '\\varepsilon_0',
    '\\kq': '\\dfrac{1}{4\\pi\\varepsilon_0}', '\\dd': '\\,\\mathrm{d}', '\\divg': '\\nabla\\cdot', '\\curl': '\\nabla\\times',
    '\\lap': '\\nabla^2', '\\sr': '\\boldsymbol{\\mathfrak{r}}', '\\srh': '\\hat{\\boldsymbol{\\mathfrak{r}}}', '\\srm': '\\mathfrak{r}',
    '\\Qenc': 'Q_{\\text{enc}}', '\\un': '\\,\\text{#1}',
    '\\cmm': '\\,\\text{cm}^{-3}', '\\cms': '\\,\\text{cm}^2/\\text{V·s}', '\\eV': '\\,\\text{eV}',
  };
  Object.assign(MACROS, (window.COURSE && COURSE.meta && COURSE.meta.macros) || {});

  function escMath(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  // straight double quotes in prose become curly ones (the serif font draws " as a closing quote).
  // Open or close is decided by the character before it, tracked across math pieces; tags are left alone.
  function smartQuotes(t, prev) {
    return t.split(/(<[^>]*>)/g).map((p, i) => {
      if (i % 2) return p;
      let out = '';
      for (const ch of p) {
        if (ch === '"') out += (/^$|[\s([{—–-]/.test(prev) ? '“' : '”');
        else out += ch;
        prev = ch;
      }
      return out;
    }).join('');
  }

  // Math is swapped for placeholders first, so bold, italics and quotes can wrap it (*find $V$ outside.*),
  // then restored untouched. An unpaired ** or * is left as text.
  // A backslash-dollar (\$5) is a literal dollar sign: inside math it stays \$ for KaTeX, in text it becomes a lone
  // "$" in its own element so neither the math splitter nor KaTeX's auto-render pairs it with another one.
  function inline(s) {
    const math = [];
    let t = String(s).replace(/\\\$/g, '\u0003').replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g, (m) => { math.push(m.replace(/\u0003/g, () => '\\$')); return `\u0001${math.length - 1}\u0002`; });
    t = smartQuotes(t, '')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+?)\*\*/g, '<b>$1</b>')
      .replace(/(^|[^*\w])\*([^*\n]+?)\*(?!\w)/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\((#[^)]+)\)/g, '<a href="$2">$1</a>')
      .replace(/\[([^\]]+)\]\(([\w./-]+\.(?:pdf|html))\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    return t.replace(/\u0001(\d+)\u0002/g, (_, i) => escMath(math[+i])).replace(/\u0003/g, () => '<span class="usd">$</span>');
  }
  const inlineSeg = inline;

  function mdToHtml(src) {
    if (!src) return '';
    const raw = src.replace(/\r/g, '').split('\n');
    const ind = Math.min(...raw.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    const L = raw.map((l) => l.slice(Number.isFinite(ind) ? ind : 0));
    const blocks = [];
    let cur = [];
    let inMath = false;
    for (const l of L) {
      if (!l.trim() && !inMath) { if (cur.length) blocks.push(cur); cur = []; continue; }
      cur.push(l);
      const n = (l.match(/\$\$/g) || []).length;
      if (n % 2) inMath = !inMath;
    }
    if (cur.length) blocks.push(cur);
    // A callout absorbs following blocks that are indented by two or more spaces.
    const merged = [];
    for (const b of blocks) {
      const prev = merged[merged.length - 1];
      if (prev && prev[0].startsWith('!!') && /^ {2,}\S/.test(b[0])) prev.push('', ...b);
      else merged.push(b);
    }
    return merged.map(renderBlock).join('');
  }

  const LIST_RE = /^\s*([-*]|\d+\.) /;

  function renderBlock(lines) {
    const first = lines[0];
    // A paragraph that runs straight into a list: split them.
    if (!first.startsWith('!!') && !LIST_RE.test(first) && !first.trim().startsWith('$$') && !first.startsWith('|')) {
      const j = lines.findIndex((l) => LIST_RE.test(l));
      if (j > 0) return renderBlock(lines.slice(0, j)) + renderBlock(lines.slice(j));
    }
    if (first.startsWith('!!')) {
      const m = /^!!(\w+)\s*(.*)$/.exec(first);
      const body = mdToHtml(lines.slice(1).join('\n'));
      return `<aside class="call call-${m[1]}">${m[2] ? `<div class="call-t">${inline(m[2])}</div>` : ''}${body}</aside>`;
    }
    if (first.startsWith('#')) {
      const lvl = first.match(/^#+/)[0].length;
      const h = `<h${lvl + 2}>${inline(first.replace(/^#+\s*/, ''))}</h${lvl + 2}>`;
      return lines.length > 1 ? h + renderBlock(lines.slice(1)) : h;
    }
    if (first.trim().startsWith('$$')) {
      // Display math ends at the line that closes it; anything after is ordinary text.
      let open = false, end = lines.length;
      for (let i = 0; i < lines.length; i++) {
        if ((lines[i].match(/\$\$/g) || []).length % 2) open = !open;
        if (!open) { end = i + 1; break; }
      }
      const math = `<div class="mathblock">${escMath(lines.slice(0, end).join('\n'))}</div>`;
      return end < lines.length ? math + renderBlock(lines.slice(end)) : math;
    }
    if (/^\s*[-*] /.test(first)) return list(lines, 'ul', /^\s*[-*] /);
    if (/^\s*\d+\. /.test(first)) return list(lines, 'ol', /^\s*\d+\. /);
    if (first.startsWith('|')) return table(lines);
    return `<p>${inline(lines.join(' '))}</p>`;
  }

  function list(lines, tag, re) {
    const items = [];
    for (const l of lines) {
      if (re.test(l)) items.push(l.replace(re, ''));
      else if (items.length) items[items.length - 1] += ' ' + l.trim();
    }
    return `<${tag}>${items.map((i) => `<li>${inline(i)}</li>`).join('')}</${tag}>`;
  }

  function table(lines) {
    const rows = lines.filter((l) => !/^\|\s*:?-+/.test(l)).map((l) => l.replace(/^\||\|$/g, '').split(' | ').map((c) => c.trim()));
    const [h, ...b] = rows;
    return `<div class="tablewrap"><table><thead><tr>${h.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${b.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  // Text with drawings: a line "[[fig:key]]" is replaced by figs[key] = {fig | svg, cap}.
  // a figure is an SVG string, or a circuit netlist that the site's Schem kit draws
  const figOf = (fig, opts) => (typeof fig === 'string' ? fig : (fig && window.Schem ? Schem.render(fig, opts || {}) : String(fig || '')));
  function figureHtml(F) {
    if (!F) return '';
    const body = F.svg || figOf(F.fig, F.opts);
    return `<figure class="fig">${body}${F.cap ? `<figcaption>${inline(F.cap)}</figcaption>` : ''}</figure>`;
  }
  function rich(src, figs) {
    if (!src) return '';
    if (!figs) return mdToHtml(src);
    return src.split(/^[ 	]*\[\[fig:([\w-]+)\]\][ 	]*$/m).map((seg, i) => (i % 2 ? figureHtml(figs[seg]) : mdToHtml(seg))).join('');
  }

  function renderMath(el) {
    if (window.FigLabels) window.FigLabels.lift(el);        // labels out of the SVG before KaTeX touches them
    if (window.renderMathInElement) {
      window.renderMathInElement(el, {
        delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
        macros: MACROS, throwOnError: false, strict: 'ignore',
      });
    }
    if (window.declutter) window.declutter(el);
    fitMath(el);
  }

  // On a phone, an equation chain too wide for the column is re-typeset as stacked lines: a new line at each
  // top-level = (aligned on it), or at each \qquad between separate equations. Wide screens get the original back.
  function stackTeX(tex) {
    const at = [];                     // [index, kind, length] of top-level break points
    let depth = 0;
    for (let i = 0; i < tex.length; i++) {
      const c = tex[i];
      if (c === '\\') {
        const m = /^\\([A-Za-z]+|.)/.exec(tex.slice(i));
        const w = m[1];
        if (w === 'left' || w === 'begin') depth++;
        else if (w === 'right' || w === 'end') depth--;
        else if (depth === 0 && (w === 'qquad' || w === 'quad')) at.push([i, 'q', m[0].length]);
        else if (depth === 0 && w === 'approx') at.push([i, '=', m[0].length]);
        i += m[0].length - 1;
        continue;
      }
      if (c === '{') depth++;
      else if (c === '}') depth--;
      else if (c === '=' && depth === 0) at.push([i, '=', 1]);
    }
    const quads = at.filter((a) => a[1] === 'q');
    const cut = (marks, keep) => {
      const out = [];
      let s = 0;
      for (const [i, , n] of marks) { out.push(tex.slice(s, keep ? i : i)); s = keep ? i : i + n; }
      out.push(tex.slice(s));
      return out.map((t) => t.trim().replace(/^,|,$/g, '').trim()).filter(Boolean);
    };
    // separate equations side by side (a = b, \quad c = d): one per line. A piece with no = of its own, like
    // "\quad (r < R)", stays on the line before it.
    if (quads.length) {
      const g = cut(quads, false).reduce((acc, t) => { if (acc.length && !/=|\\approx/.test(t)) acc[acc.length - 1] += `\\quad ${t}`; else acc.push(t); return acc; }, []);
      if (g.length > 1) return `\\begin{gathered}${g.join('\\\\')}\\end{gathered}`;
    }
    const rel = at.filter((a) => a[1] === '=');
    if (rel.length < 2) return null;
    const parts = cut(rel, true);      // each part after the first starts with its = (or \approx)
    return `\\begin{aligned}${parts[0]}&${parts.slice(1).join('\\\\&')}\\end{aligned}`;
  }
  function stackMath(d, narrow) {
    if (!window.katex) return d;
    const orig = d.dataset.tex;
    let tex = null;
    if (narrow && !orig) {
      const src = (d.querySelector('annotation') || {}).textContent;
      tex = src && stackTeX(src);
      if (!tex) return d;
    } else if (!narrow && orig) tex = orig;
    else return d;
    let html;
    try { html = window.katex.renderToString(tex, { displayMode: true, macros: MACROS, throwOnError: true, strict: 'ignore' }); } catch (e) { return d; }
    const t = document.createElement('div');
    t.innerHTML = html;
    const nd = t.firstChild;
    if (narrow) nd.dataset.tex = (d.querySelector('annotation') || {}).textContent;
    d.replaceWith(nd);
    return nd;
  }

  // A display equation wider than the column is scaled down to fit (not below 70%, 60% on a phone); the rest still scrolls.
  function fitMath(el) {
    const floor = window.innerWidth < 600 ? 0.6 : 0.7;
    const narrow = window.innerWidth < 600;
    (el || document).querySelectorAll('.katex-display').forEach((d) => {
      if (!d.clientWidth) return;                     // hidden: fitted when revealed
      d.style.fontSize = '';
      if (d.dataset.tex && !narrow) d = stackMath(d, false);
      else if (narrow && d.scrollWidth > d.clientWidth * 1.01) d = stackMath(d, true);
      const over = d.scrollWidth / d.clientWidth;
      if (over > 1.01) d.style.fontSize = `${Math.max(floor, 1 / over) * 100}%`;
    });
    (el || document).querySelectorAll('.katex').forEach((k) => {
      if (k.closest('.katex-display, .figov')) return;
      k.classList.remove('kwide');
      const host = k.parentElement && k.parentElement.closest('p, li, div, td, button');
      if (host && host.clientWidth && k.getBoundingClientRect().width > host.clientWidth) k.classList.add('kwide');
    });
  }
  let fitTimer = null;
  window.addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(() => fitMath(document.getElementById('main')), 150); });

  function texInline(t) {
    if (window.katex) { try { return window.katex.renderToString(t, { macros: MACROS, throwOnError: false }); } catch (e) { /* fallthrough */ } }
    return U.esc(t);
  }

  // units next to an answer box, as TeX: letters upright (cm, V·s), Ω and μ as symbols, ^{…} and _{…} kept
  function unitTeX(u) {
    return String(u).replace(/(\\[a-zA-Z]+)|([ΩΩ])|([μµ])|(·)|([A-Za-z]+)/g, (m, cmd, om, mu, dot, w) => (cmd || (om ? '\\Omega ' : mu ? '\\mu ' : dot ? '{\\cdot}' : `\\text{${w}}`)));
  }

  // ---------------------------------------------------------------- course index
  const LESSONS = [];
  const BYID = new Map();
  function indexCourse() {
    COURSE.units.forEach((u, ui) => {
      u.lessons.forEach((l, li) => {
        l.unit = u; l.ui = ui; l.li = li;
        l.steps.forEach((s, si) => {
          if (s.t === 'prob') s.key = s.id || `${l.id}.p${si}`;
          if (s.t === 'gen') s.key = s.id || `${l.id}.g${si}`;
        });
        LESSONS.push(l);
        BYID.set(l.id, l);
      });
    });
  }

  function lessonProgress(l) {
    let tot = 0, got = 0;
    for (const s of l.steps) {
      if (s.t === 'prob') { tot++; if (Store.isDone(s.key)) got++; }
      if (s.t === 'gen') { tot++; if (Store.gen(s.key) >= s.need) got++; }
    }
    return { tot, got, pct: tot ? got / tot : (Store.isDone('visit:' + l.id) ? 1 : 0) };
  }
  function unitProgress(u) {
    let tot = 0, got = 0;
    u.lessons.forEach((l) => { const p = lessonProgress(l); tot += p.tot || 1; got += p.tot ? p.got : p.pct; });
    return tot ? got / tot : 0;
  }
  // Exams: COURSE.exams lists them in order; each unit says which one it belongs to (unit.exam). The current exam is
  // COURSE.meta.current, else the first one that has units. Progress, the home page and #/sheet, #/quiz, #/drill follow it.
  const EXAMS = () => COURSE.exams || [];
  const examOf = (id) => EXAMS().find((e) => e.id === id);
  function current() {
    const m = COURSE.meta || {};
    return examOf(m.current) || EXAMS().find((e) => COURSE.units.some((u) => u.exam === e.id)) || { id: null, title: '' };
  }
  const examUnits = (e) => COURSE.units.filter((u) => u.exam === e.id && !u.extra);
  // exam.include: other exams whose units are studied again with this one (they sit on its study path, not under review)
  const included = (e) => (e.include || []).map(examOf).filter(Boolean);
  const inExam = (e, u) => u.exam === e.id || (e.include || []).includes(u.exam);
  const pathUnits = (e) => examUnits(e).concat(...included(e).map(examUnits));
  function courseProgress() {
    let tot = 0, got = 0;
    const cur = current();
    LESSONS.filter((l) => !l.unit.extra && (!cur.id || inExam(cur, l.unit))).forEach((l) => { const p = lessonProgress(l); tot += p.tot || 1; got += p.tot ? p.got : p.pct; });
    return tot ? got / tot : 0;
  }
  const NAME = () => (COURSE.meta && COURSE.meta.name) || 'Course';

  const KIND = {
    lesson: 'Lesson', checkpoint: 'Checkpoint', pset: 'Problem Set', exam: 'Past midterm',
    mock: 'Mock exam', review: 'Mixed review', read: 'Reference', paper: 'Typed exam',
    hw: 'Homework', disc: 'Discussion', quiz: 'Concept quiz', lecture: 'Lecture walkthrough',
  };

  // ---------------------------------------------------------------- sidebar
  function statusIcon(p) {
    if (p.tot === 0) return '<span class="st st-read"></span>';
    if (p.got >= p.tot) return '<span class="st st-done" title="Complete"></span>';
    if (p.got > 0) return `<span class="st st-part" style="--p:${p.pct}" title="${p.got}/${p.tot}"></span>`;
    return '<span class="st st-none"></span>';
  }

  function buildSidebar(activeId) {
    const sb = document.getElementById('sidebar');
    const openUnit = activeId ? BYID.get(activeId)?.unit : null;
    const unitHtml = (u) => {
      const pct = Math.round(unitProgress(u) * 100);
      const open = openUnit === u || (!openUnit && u === COURSE.units[0]);
      return `<details class="unit" ${open ? 'open' : ''}><summary><span class="u-num">${u.num}</span><span class="u-title">${u.title}</span><span class="u-pct">${pct}%</span></summary><ol>${u.lessons.map((l) => {
        const p = lessonProgress(l);
        return `<li class="${l.id === activeId ? 'active' : ''} k-${l.kind || 'lesson'}"><a href="#/l/${l.id}">${statusIcon(p)}<span class="l-title">${l.title}</span>${l.kind && l.kind !== 'lesson' ? `<span class="l-kind">${KIND[l.kind]}</span>` : ''}</a></li>`;
      }).join('')}</ol></details>`;
    };
    const cur = current();
    const extras = COURSE.units.filter((u) => u.extra);
    const extraOpen = openUnit && openUnit.extra;
    // the current exam's units first; every other exam that has units sits in its own collapsed group
    const others = EXAMS().filter((e) => e.id !== cur.id && !inExam(cur, { exam: e.id }) && examUnits(e).length).map((e) => {
      const open = openUnit && openUnit.exam === e.id;
      return `<details class="extra-group" ${open ? 'open' : ''}><summary>${e.title}: ${e.scope || ''}</summary>${examUnits(e).map(unitHtml).join('')}</details>`;
    }).join('');
    const mine = COURSE.units.filter((u) => !u.extra && (!cur.id || u.exam === cur.id || !u.exam));
    const alsoHtml = included(cur).map((e) => `<p class="sb-exam">${e.includeTitle || e.title}</p>${examUnits(e).map(unitHtml).join('')}`).join('');
    sb.innerHTML = `<nav aria-label="Course">${cur.id ? `<p class="sb-exam">${cur.title}</p>` : ''}${mine.map(unitHtml).join('')}${alsoHtml}${others}${extras.length ? `<details class="extra-group" ${extraOpen ? 'open' : ''}><summary>Extra: not needed for the exam</summary>${extras.map(unitHtml).join('')}</details>` : ''}</nav>`;
    renderMath(sb);
    const act = sb.querySelector('li.active');
    if (act) act.scrollIntoView({ block: 'nearest' });
  }

  function updateTopProgress() {
    const pct = Math.round(courseProgress() * 100);
    document.getElementById('top-pct').textContent = pct + '%';
    document.getElementById('top-bar').style.width = pct + '%';
  }

  // ---------------------------------------------------------------- home
  function daysTo(iso) {
    if (!iso) return '';
    const ms = new Date(iso) - new Date();
    if (ms < -3 * 3600e3) return 'done';
    const day = (t) => { const x = new Date(t); x.setHours(0, 0, 0, 0); return x; };
    const d = Math.round((day(iso) - day(Date.now())) / 86400e3);          // calendar days, so the eve of an exam says tomorrow
    return d <= 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`;
  }
  // a small progress ring (a check when complete)
  function ring(f) {
    const r = 9, c = 2 * Math.PI * r, done = f >= 0.999;
    return `<svg class="ring${done ? ' full' : ''}" viewBox="0 0 24 24" aria-label="${Math.round(f * 100)}% complete"><circle class="ring-bg" cx="12" cy="12" r="${r}"/>${f > 0 ? `<circle class="ring-fg" cx="12" cy="12" r="${r}" stroke-dasharray="${(c * Math.min(f, 1)).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 12 12)"/>` : ''}${done ? '<path class="ring-ok" d="M8 12.3l2.6 2.6L16 9.6"/>' : ''}</svg>`;
  }
  // Home: what to do next, overall progress, an optional plan, then the units as grouped lists.
  // COURSE.meta.home = 'lessons' lists every lesson under its unit (short courses); 'units' lists one row per unit.
  function renderHome() {
    const main = document.getElementById('main');
    const M = META(), cur = current();
    const units = cur.id ? pathUnits(cur) : COURSE.units.filter((u) => !u.extra);
    const study = units.filter((u) => !u.tools), tools = units.filter((u) => u.tools);
    const mine = units.flatMap((u) => u.lessons);      // the current exam's own units first, then any it includes
    const next = mine.find((l) => { const p = lessonProgress(l); return p.tot && p.got < p.tot; }) || mine[0] || LESSONS[0];
    const lastL = Store.s.last && BYID.get(Store.s.last);
    const last = lastL && units.includes(lastL.unit) ? lastL : null;
    const pct = Math.round(courseProgress() * 100);
    const days = daysTo(cur.date);
    const title = M.title || `${NAME()}${cur.title ? ` · ${cur.title}` : ''}`;
    const lede = M.lede || [cur.when ? `${cur.when}${days && days !== 'done' ? ` <b class="when">${days}</b>` : ''}` : '', cur.blurb || ''].filter(Boolean).join('<br>');
    const plan = cur.plan ? { title: cur.planTitle, items: cur.plan } : M.plan;
    const row = (href, num, t, sub, f, done) => `<a class="row${done ? ' done' : ''}" href="${href}"><span class="row-num">${num ?? ''}</span><span class="row-main"><span class="row-title">${t}</span>${sub ? `<span class="row-sub">${sub}</span>` : ''}</span><span class="row-end">${f === null ? '<span class="chev"></span>' : ring(f)}</span></a>`;
    const lessonRow = (l) => { const p = lessonProgress(l); return row(`#/l/${l.id}`, l.topic, l.title, l.ref || (l.sec ? `§${l.sec}` : ''), p.tot ? p.pct : null, p.tot && p.got >= p.tot); };
    const unitRow = (u) => { const f = unitProgress(u); return row(`#/l/${u.lessons[0].id}`, String(u.num).replace(/^Unit /, ''), u.title, u.blurb || '', f, f >= 0.999); };
    const group = (h, rows, cls = '') => `<section class="group ${cls}">${h ? `<h2 class="group-h">${h}</h2>` : ''}<div class="list">${rows}</div></section>`;
    const own = study.filter((u) => !cur.id || u.exam === cur.id);
    const lists = M.home === 'units'
      ? group(M.unitsTitle || 'Study path', own.map(unitRow).join(''))
        + included(cur).map((e) => group(`${e.includeTitle || e.title}${e.includeSub ? ` <span class="group-sub">${e.includeSub}</span>` : ''}`, study.filter((u) => u.exam === e.id).map(unitRow).join(''))).join('')
      : study.map((u) => group(`<span class="u-num">${u.num}</span> ${u.title}`, u.lessons.map(lessonRow).join(''))).join('');
    const toolTitle = (u) => (cur.id && u.exam !== cur.id && examOf(u.exam) ? `${examOf(u.exam).title}: ${u.title}` : u.title);
    const toolLists = tools.map((u) => group(toolTitle(u), u.lessons.filter((l) => !l.hideHome).map((l) => { const p = lessonProgress(l); return row(`#/l/${l.id}`, '', l.title, l.sub || '', p.tot ? p.pct : null, p.tot && p.got >= p.tot); }).join(''))).join('');
    const extras = COURSE.units.filter((u) => u.extra);
    const later = EXAMS().filter((e) => e.id !== cur.id && !e.past && !inExam(cur, { exam: e.id }));
    const earlier = EXAMS().filter((e) => e.id !== cur.id && e.past && !inExam(cur, { exam: e.id }) && examUnits(e).length);   // exam.past: already taken, kept as review
    main.innerHTML = `
      <section class="home">
        <header class="hero">
          ${M.eyebrow ? `<p class="eyebrow">${M.eyebrow}</p>` : ''}
          <h1>${title}</h1>
          ${lede ? `<p class="lede">${lede}</p>` : ''}
          <div class="hero-actions">
            <a class="btn primary" href="#/l/${(last || next).id}">${last ? 'Continue' : 'Start'}<span class="btn-sub">${(last || next).title}</span></a>
            ${(M.actions || []).map((a) => `<a class="btn" href="${a.href}">${a.label}</a>`).join('')}
          </div>
        </header>
        <div class="overall card"><div class="overall-top"><span>${cur.title || 'Course'} progress</span><b>${pct}%</b></div><div class="meter"><span style="width:${pct}%"></span></div></div>
        ${plan ? `<section class="plan card"><h2>${plan.title || 'Plan'}</h2><ol>${plan.items.map((x) => `<li>${x}</li>`).join('')}</ol>${plan.note ? `<p class="plan-note">${plan.note}</p>` : ''}</section>` : ''}
        ${lists}${toolLists}
        ${extras.length ? group(M.extraTitle || 'Extra', extras.map(unitRow).join(''), 'muted') : ''}
        ${earlier.map((e) => group(`${e.title} review${e.scope ? ` <span class="group-sub">${e.scope}</span>` : ''}`, examUnits(e).map(unitRow).join(''), 'muted')).join('')}
        ${later.length ? `<section class="group muted"><h2 class="group-h">Later</h2><div class="list">${later.map((e) => `<div class="row static"><span class="row-num"></span><span class="row-main"><span class="row-title">${e.title}</span><span class="row-sub">${e.scope || ''}${examUnits(e).length ? '' : ' · not added yet'}</span></span></div>`).join('')}</div></section>` : ''}
        ${M.howto ? `<p class="howto">${M.howto}</p>` : ''}
        <p class="reset-row"><button class="btn subtle" id="reset">Reset progress</button><span class="reset-ask" hidden>Erase all progress on this device? <button class="btn danger" id="reset-yes">Erase</button> <button class="btn subtle" id="reset-no">Keep</button></span></p>
      </section>`;
    const ask = main.querySelector('.reset-ask');
    main.querySelector('#reset').addEventListener('click', () => { ask.hidden = false; });
    main.querySelector('#reset-no').addEventListener('click', () => { ask.hidden = true; });
    main.querySelector('#reset-yes').addEventListener('click', () => { Store.reset(); route(); });
    renderMath(main);
    buildSidebar(null);
    updateTopProgress();
    document.title = NAME();
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- lesson page
  function renderLesson(l) {
    Store.setLast(l.id);
    const main = document.getElementById('main');
    const idx = LESSONS.indexOf(l);
    const prev = LESSONS[idx - 1], next = LESSONS[idx + 1];
    main.innerHTML = `
      <article class="lesson k-${l.kind || 'lesson'}">
        <header class="l-head">
          <p class="eyebrow">${l.unit.num} · ${l.unit.title}${l.topic ? ` · Topic ${l.topic}` : ''}${l.ref ? ` · ${l.ref}` : l.sec ? ` · §${l.sec}` : ''}</p>
          <h1>${l.title}</h1>
          ${l.kind && l.kind !== 'lesson' ? `<span class="kind-pill">${KIND[l.kind]}</span>` : ''}
          <div class="l-progress"><div class="meter"><span></span></div><span class="l-count"></span></div>
        </header>
        <div class="steps"></div>
        <nav class="l-nav">
          ${prev ? `<a class="btn" href="#/l/${prev.id}">← ${prev.title}</a>` : '<span></span>'}
          ${next ? `<a class="btn primary" href="#/l/${next.id}">${next.title} →</a>` : '<a class="btn primary" href="#/">Back to overview</a>'}
        </nav>
      </article>`;
    const wrap = main.querySelector('.steps');
    if (l.steps.some((s) => s.t === 'paper')) {
      const bar = document.createElement('div');
      bar.className = 'pp-bar';
      bar.innerHTML = '<button class="btn pp-all" aria-pressed="false">Show all answers</button>';
      const b = bar.firstChild;
      b.addEventListener('click', () => {
        const show = b.getAttribute('aria-pressed') !== 'true';
        wrap.querySelectorAll('.pp-tog').forEach((t) => setAnswer(t, show));
        b.setAttribute('aria-pressed', show);
        b.textContent = show ? 'Hide all answers' : 'Show all answers';
      });
      wrap.appendChild(bar);
    }
    let pnum = 0;
    const inits = [];
    for (const s of l.steps) {
      if (s.t === 'paper') {
        wrap.appendChild(paperBlock(s));
      } else if (s.t === 'read') {
        const d = document.createElement('section');
        d.className = 'read';
        const figHtml = s.fig ? `<figure class="fig">${figOf(s.fig)}</figure>` : '';
        d.innerHTML = rich(s.md, s.figs) + figHtml + (s.after ? rich(s.after, s.figs) : '');
        wrap.appendChild(d);
      } else if (s.t === 'widget') {
        const d = document.createElement('section');
        d.className = 'widget';
        d.innerHTML = s.html || '';
        wrap.appendChild(d);
        if (s.init) inits.push([s.init, d]);
      } else if (s.t === 'prob') {
        pnum++;
        wrap.appendChild(staticCard(s, pnum, l));
      } else if (s.t === 'gen') {
        pnum++;
        wrap.appendChild(genCard(s, pnum, l));
      }
    }
    if (!l.steps.some((s) => s.t === 'prob' || s.t === 'gen')) Store.markDone('visit:' + l.id);
    for (const [fn, el] of inits) { try { fn(el); } catch (e) { el.insertAdjacentHTML('beforeend', `<p class="err">Widget error: ${U.esc(e.message)}</p>`); } }
    renderMath(main);
    refreshLessonProgress(l);
    buildSidebar(l.id);
    updateTopProgress();
    document.title = `${l.title} · ${NAME()}`;
    window.scrollTo(0, 0);
  }

  // typed exam paper: question as printed, answer hidden behind its own toggle
  function paperBlock(s) {
    const d = document.createElement('section');
    d.className = 'pp';
    d.innerHTML = (s.html || '') + (s.head ? `<div class="pp-head">${rich(s.head, s.figs)}</div>` : '')
      + (s.items || []).map((it) => `
        <div class="pp-item">
          <div class="pp-q">${rich(it.q, it.figs)}</div>
          <button class="btn pp-tog" aria-expanded="false">Show answer</button>
          <div class="pp-ans" hidden>
            <div class="pp-final"><div class="sol-h">Answer</div>${rich(it.ans)}</div>
            ${it.sol ? `<div class="sol-h">Worked solution</div>${rich(it.sol, it.figs)}` : ''}
          </div>
        </div>`).join('');
    d.querySelectorAll('.pp-tog').forEach((b) => b.addEventListener('click', () => setAnswer(b, b.getAttribute('aria-expanded') !== 'true')));
    return d;
  }
  function setAnswer(b, show) {
    const a = b.nextElementSibling;
    a.hidden = !show;
    b.setAttribute('aria-expanded', show);
    b.textContent = show ? 'Hide answer' : 'Show answer';
    if (show) renderMath(a);
  }

  function refreshLessonProgress(l) {
    const p = lessonProgress(l);
    const bar = document.querySelector('.l-progress .meter span');
    const cnt = document.querySelector('.l-count');
    if (!bar) return;
    bar.style.width = Math.round(p.pct * 100) + '%';
    cnt.textContent = p.tot ? `${p.got} of ${p.tot} complete` : 'Reading';
  }

  function onProgress(l) {
    refreshLessonProgress(l);
    buildSidebar(l.id);
    updateTopProgress();
  }

  // ---------------------------------------------------------------- problem cards
  function staticCard(s, n, l) {
    const el = document.createElement('div');
    const solvedBefore = Store.isDone(s.key);
    mountProblem(el, s, {
      n, lesson: l, solved: solvedBefore,
      onCorrect() { if (!Store.isDone(s.key)) { Store.markDone(s.key); onProgress(l); } },
    });
    return el;
  }

  function genCard(s, n, l) {
    const el = document.createElement('div');
    const make = () => {
      const name = s.opts.pool ? U.pick(s.opts.pool) : s.name;
      const g = GENS[name];
      if (!g) return { q: `Missing generator **${name}**.`, parts: [] };
      const p = g(s.opts);
      p.genName = name;
      return p;
    };
    const draw = () => {
      const p = make();
      mountProblem(el, p, {
        n, lesson: l, gen: true, need: s.need, count: Store.gen(s.key),
        onCorrect(viewedSol) {
          if (!viewedSol) { Store.incGen(s.key); onProgress(l); }
          return Store.gen(s.key);
        },
        onNew() { draw(); renderMath(el); },
      });
    };
    draw();
    return el;
  }

  // A course can ask for multiple-choice options in a fresh random order each time (meta.shuffle); content then lists
  // them in any order (usually the right answer first). A part with fixed: true keeps its order ("all of the above").
  function shufflePart(pt) {
    const idx = U.shuffle(pt.mc.map((_, i) => i));
    return Object.assign({}, pt, { mc: idx.map((i) => pt.mc[i]), a: idx.indexOf(pt.a), why: pt.why ? idx.map((i) => pt.why[i]) : pt.why });
  }

  function mountProblem(host, p, ctx) {
    const parts = (p.parts || []).map((pt) => (META().shuffle && pt.mc && !pt.fixed ? shufflePart(pt) : pt));
    const S = (p.fig && window.Schem && parts.some((pt) => typeof pt.ans === 'function')) ? Schem.solve(p.fig) : null;
    parts.forEach((pt) => { if (typeof pt.ans === 'function') pt._ans = pt.ans(S); else pt._ans = pt.ans; });

    // Plan first (optional): p.plan is one step or a list of steps { q, opts, a, why: [md|null], move }. Each step asks
    // how to attack the problem before any number; a wrong pick explains itself and is crossed out, the right one shows
    // the move. The answer boxes, hints and solution stay hidden until every step is answered.
    const plan = p.plan ? (Array.isArray(p.plan) ? p.plan : [p.plan]).map((s) => {
      const pt = { mc: s.opts || s.mc, a: s.a, why: s.why };
      return Object.assign({}, s, META().shuffle && !s.fixed ? shufflePart(pt) : pt);
    }) : null;
    const planHtml = plan ? `<div class="plan">${plan.map((s, k) => `
      <div class="plan-step" data-k="${k}"${k ? ' hidden' : ''}>
        <div class="plan-q"><span class="plan-tag">${plan.length > 1 ? `Plan · step ${k + 1} of ${plan.length}` : 'Plan first'}</span>${rich(s.q || 'Before any numbers: how do you attack this?')}</div>
        <div class="opts">${s.mc.map((o, j) => `<button type="button" class="opt plan-opt" data-j="${j}">${inline(o)}</button>`).join('')}</div>
        <div class="plan-fb" hidden></div>
      </div>`).join('')}</div>` : '';

    const tag = ctx.gen ? 'Practice' : (p.src ? '' : 'Practice');
    const srcHtml = p.src ? `<span class="src">${p.src}</span>` : `<span class="src">${tag}</span>`;
    const genMeter = ctx.gen ? `<span class="streak" title="Correct answers counted toward completion">${meterDots(ctx.count, ctx.need)}</span>` : '';
    host.className = 'prob' + (ctx.solved ? ' solved' : '') + (p.big ? ' big' : '') + (plan ? ' has-plan' : '');
    host.innerHTML = `
      <header class="p-head"><span class="p-num">${ctx.n}</span>${srcHtml}${p.title ? `<span class="p-title">${p.title}</span>` : ''}${genMeter}<span class="p-status" aria-live="polite"></span></header>
      <div class="p-q">${rich(p.q, p.figs)}</div>
      ${p.fig ? `<figure class="fig">${figOf(p.fig, p.figOpts)}</figure>` : ''}
      ${p.figHtml ? `<figure class="fig">${p.figHtml}</figure>` : ''}
      ${p.q2 ? `<div class="p-q">${mdToHtml(p.q2)}</div>` : ''}
      ${planHtml}
      <div class="p-work"${plan ? ' hidden' : ''}>
      ${plan && parts.length ? '<div class="plan-go">Now carry it out.</div>' : ''}
      <div class="parts">${parts.map((pt, i) => partHtml(pt, i)).join('')}</div>
      <div class="p-actions">
        ${parts.length ? '<button class="btn primary chk">Check</button>' : ''}
        ${(p.hints && p.hints.length) ? '<button class="btn hint">Hint</button>' : ''}
        ${p.sol ? '<button class="btn subtle solbtn">Solution</button>' : ''}
        ${ctx.gen ? '<button class="btn subtle newp">New problem</button>' : ''}
      </div>
      <div class="p-fb" aria-live="polite"></div>
      <div class="p-hints"></div>
      <div class="p-sol" hidden>${p.sol ? `<div class="sol-h">Worked solution</div>${rich(p.sol, p.figs)}` : ''}</div>
      </div>`;
    if (ctx.solved) host.querySelector('.p-status').innerHTML = '<span class="ok-badge">Solved</span>';
    if (window.MathInput) window.MathInput.upgrade(host);          // Desmos-style math boxes over the text inputs

    if (plan) {
      const work = host.querySelector('.p-work');
      let missed = 0;
      const settle = (k) => {
        const st = host.querySelector(`.plan-step[data-k="${k}"]`), s = plan[k];
        st.querySelectorAll('.plan-opt').forEach((b) => { b.disabled = true; if (+b.dataset.j === s.a) b.classList.add('right'); });
        const fb = st.querySelector('.plan-fb');
        fb.hidden = false;
        fb.className = 'plan-fb good';
        fb.innerHTML = `<p class="plan-verdict"><b>Right.</b></p>${s.move ? `<div class="plan-move"><span>The move</span>${rich(s.move, p.figs)}</div>` : ''}`;
        renderMath(fb);
        const nx = host.querySelector(`.plan-step[data-k="${k + 1}"]`);
        if (nx) { nx.hidden = false; renderMath(nx); return; }
        work.hidden = false;
        renderMath(work);
        if (!parts.length && !host.classList.contains('solved')) {     // a plan-only card is solved by its plan
          if (ctx.gen && missed) { host.querySelector('.p-fb').className = 'p-fb'; host.querySelector('.p-fb').innerHTML = 'Got there. A first-try pick counts toward the meter; try a new one.'; return; }
          host.classList.add('solved');
          host.querySelector('.p-status').innerHTML = '<span class="ok-badge">Solved</span>';
          const c = ctx.onCorrect(false);
          if (ctx.gen) { const m = host.querySelector('.streak'); if (m) m.innerHTML = meterDots(c, ctx.need); const nb2 = host.querySelector('.newp'); if (nb2) nb2.classList.add('primary'); }
        }
      };
      host.querySelectorAll('.plan-step').forEach((st) => {
        const k = +st.dataset.k, s = plan[k];
        st.querySelectorAll('.plan-opt').forEach((b) => b.addEventListener('click', () => {
          const j = +b.dataset.j;
          if (j === s.a) { settle(k); return; }
          missed++;
          b.disabled = true;
          b.classList.add('wrong');
          const fb = st.querySelector('.plan-fb');
          fb.hidden = false;
          fb.className = 'plan-fb bad';
          fb.innerHTML = `<p class="plan-verdict"><b>Not that one.</b> ${s.why && s.why[j] ? inline(s.why[j]) : ''} Try again.</p>`;
          renderMath(fb);
        }));
      });
      if (ctx.solved) plan.forEach((_, k) => settle(k));            // solved before: show the plan already worked out
    }

    let hintIx = 0, viewedSol = false, attempts = 0;
    const fb = host.querySelector('.p-fb');
    const chk = host.querySelector('.chk');

    // expression previews
    parts.forEach((pt, i) => {
      if (pt.expr === undefined) return;
      const inp = host.querySelector(`[data-part="${i}"] input.ans`);
      const pv = host.querySelector(`[data-part="${i}"] .preview`);
      const upd = () => {
        const v = inp.value.trim();
        if (!v) { pv.innerHTML = ''; return; }
        try { const ast = Expr.parse(v, Object.keys(pt.vars), pt.disp); pv.innerHTML = 'Reads as ' + texInline(Expr.toTeX(ast, pt.disp || {})); }
        catch (e) { pv.innerHTML = `<span class="err">${U.esc(e.message)}</span>`; }
      };
      inp.addEventListener('input', upd);
    });

    host.querySelectorAll('.opt').forEach((o) => o.addEventListener('click', () => {
      const grp = o.closest('.part');
      grp.querySelectorAll('.opt').forEach((x) => x.classList.remove('sel'));
      o.classList.add('sel');
      grp.classList.remove('bad', 'good');
    }));

    host.querySelectorAll('input.ans').forEach((inp) => inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); chk && chk.click(); }
    }));

    chk && chk.addEventListener('click', () => {
      attempts++;
      let allOk = true;
      const msgs = [];
      parts.forEach((pt, i) => {
        const box = host.querySelector(`[data-part="${i}"]`);
        const r = checkPart(pt, box);
        box.classList.toggle('good', r.ok);
        box.classList.toggle('bad', !r.ok);
        if (!r.ok) {
          allOk = false;
          const lbl = parts.length > 1 && pt.lbl && !pt.mc ? `${lblTex(pt.lbl)}: ` : '';
          if (r.msg || r.err) msgs.push(lbl + (r.err || r.msg));
        }
      });
      if (allOk) {
        host.classList.add('solved');
        host.querySelector('.p-status').innerHTML = '<span class="ok-badge">Solved</span>';
        let extra = '';
        if (ctx.gen) {
          const c = ctx.onCorrect(viewedSol);
          const m = host.querySelector('.streak');
          if (m) m.innerHTML = meterDots(c, ctx.need);
          extra = viewedSol ? ' (You viewed the solution, so this one doesn\'t count. Try a new one.)'
            : (c >= ctx.need ? ' This skill is complete. Keep drilling if you like.' : ` ${ctx.need - c} more to complete this skill.`);
          host.querySelector('.newp').classList.add('primary');
        } else ctx.onCorrect();
        fb.className = 'p-fb good';
        fb.innerHTML = `<b>Correct.</b>${extra}`;
        if (!viewedSol && p.sol && !ctx.gen) host.querySelector('.solbtn').textContent = 'Compare with solution';
      } else {
        fb.className = 'p-fb bad';
        const nudge = (attempts >= 2 && p.hints && hintIx < p.hints.length) ? ' <span class="nudge">Stuck? Try a hint.</span>' : '';
        fb.innerHTML = `<b>Not yet.</b> ${msgs.map(inline).join(' ')}${nudge}`;
      }
      renderMath(fb);
    });

    const hb = host.querySelector('.hint');
    hb && hb.addEventListener('click', () => {
      if (hintIx >= p.hints.length) return;
      const d = document.createElement('div');
      d.className = 'hint-item';
      d.innerHTML = `<span class="hint-n">Hint ${hintIx + 1}/${p.hints.length}</span>${rich(p.hints[hintIx], p.figs)}`;
      host.querySelector('.p-hints').appendChild(d);
      renderMath(d);
      hintIx++;
      if (hintIx >= p.hints.length) { hb.disabled = true; hb.textContent = 'No more hints'; }
    });

    const sb = host.querySelector('.solbtn');
    sb && sb.addEventListener('click', () => {
      const sol = host.querySelector('.p-sol');
      sol.hidden = !sol.hidden;
      if (!sol.hidden) { viewedSol = viewedSol || !host.classList.contains('solved'); renderMath(sol); }
      sb.textContent = sol.hidden ? 'Solution' : 'Hide solution';
    });

    const nb = host.querySelector('.newp');
    nb && nb.addEventListener('click', () => ctx.onNew());
  }

  function meterDots(c, need) {
    if (need > 12) return `<em>${c} / ${need}</em>`; // long meters as a count, so they never overflow a phone
    let s = '';
    for (let i = 0; i < need; i++) s += `<i class="${i < c ? 'on' : ''}"></i>`;
    return s + (c > need ? `<em>+${c - need}</em>` : '');
  }

  // answer-box label: TeX unless it is plain words (no TeX characters, a space, a 4+ letter word)
  const lblTex = (l) => (/(^|[^\\])\$/.test(l) || (!/[\\_^{}]/.test(l) && /\s/.test(l) && /[A-Za-z]{4,}/.test(l)) ? l : `$${l}$`);

  function partHtml(pt, i) {
    const lbl = pt.lbl ? `<span class="pl">${inline(lblTex(pt.lbl))}${pt.mc ? '' : ' ='}</span>` : '';
    if (pt.mc) {
      const short = pt.mc.every((o) => String(o).length <= 3);   // single letters etc.: one compact row
      return `<div class="part mc" data-part="${i}">${pt.lbl ? `<div class="mc-q">${inline(pt.lbl)}</div>` : ''}<div class="opts${short ? ' short' : ''}">${pt.mc.map((o, j) => `<button type="button" class="opt" data-j="${j}">${inline(o)}</button>`).join('')}</div><span class="mark"></span></div>`;
    }
    if (pt.expr !== undefined) {
      const vars = Object.keys(pt.vars).map((v) => `<code>${v}</code>`).join(' ');
      return `<div class="part expr" data-part="${i}">${lbl}<input class="ans" type="text" autocomplete="off" spellcheck="false" aria-label="${U.esc(pt.lbl || 'answer')}"><span class="mark"></span><div class="expr-meta"><span class="vars">Variables: ${vars}</span><span class="preview"></span></div></div>`;
    }
    return `<div class="part num" data-part="${i}">${lbl}<input class="ans" type="text" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="${U.esc(pt.lbl || 'answer')}">${pt.unit ? `<span class="unit">$${unitTeX(pt.unit)}$</span>` : ''}<span class="mark"></span></div>`;
  }

  function checkPart(pt, box) {
    if (pt.mc) {
      const sel = box.querySelector('.opt.sel');
      if (!sel) return { ok: false, msg: 'Pick an option.' };
      const j = +sel.dataset.j;
      return j === pt.a ? { ok: true } : { ok: false, msg: pt.why && pt.why[j] ? pt.why[j] : 'Not that one.' };
    }
    const ansEl = box.querySelector('input.ans');
    if (ansEl._mf && window.MathInput) ansEl.value = window.MathInput.latexToExpr(ansEl._mf.value);   // read the math box itself
    const v = ansEl.value;
    if (!v.trim()) return { ok: false, msg: 'Enter an answer.' };
    if (pt.expr !== undefined) return Expr.checkExpr(v, pt.expr, pt);
    let u;
    try { u = Expr.parseNumber(v); } catch (e) { return { ok: false, err: e.message }; }
    if (pt.accept && pt.accept.some((a) => Math.abs(u - a) <= 0.015 * Math.abs(a) + 1e-12)) return { ok: true };
    // traps: known wrong answers (a common slip) with a message that names the slip
    const trap = (pt.traps || []).find((t) => Math.abs(u - t.v) <= 0.015 * Math.abs(t.v) + 1e-12);
    if (trap) return { ok: false, msg: trap.msg };
    return Expr.compareNumber(u, pt._ans, pt.tol || {}, v);
  }

  // ---------------------------------------------------------------- router
  function route() {
    const h = location.hash || '#/';
    const m = /^#\/l\/(.+)$/.exec(h);
    // #/sheet, #/quiz, #/drill open the current exam's pages; #/<exam>/sheet etc. another exam's; meta.aliases adds more
    const cur = current();
    const ALIAS = Object.assign({}, cur.sheet ? { '#/sheet': cur.sheet } : {}, cur.quiz ? { '#/quiz': cur.quiz } : {}, cur.drill ? { '#/drill': cur.drill } : {}, META().aliases || {});
    const em = /^#\/([\w-]+)\/(sheet|quiz|drill)$/.exec(h);
    const id = ALIAS[h] || (em && examOf(em[1]) && examOf(em[1])[em[2]]) || (m && m[1]);
    document.body.classList.remove('nav-open');
    document.querySelectorAll('.top-link, .tab[href]').forEach((tl) => {
      const href = tl.getAttribute('href');
      tl.classList.toggle('on', (href === '#/' && !(id && BYID.has(id))) || (!!ALIAS[href] && ALIAS[href] === id));
    });
    if (id && BYID.has(id)) renderLesson(BYID.get(id));
    else renderHome();
  }

  // ---------------------------------------------------------------- theme: follows the system until the toggle is used
  function initTheme() {
    const k = `${META().key || 'course'}.theme`;
    let t = null;
    try { t = localStorage.getItem(k); } catch (e) { /* ignore */ }
    if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
    const btn = document.getElementById('theme');
    if (btn) btn.addEventListener('click', () => {
      const now = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      const nt = now === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = nt;
      try { localStorage.setItem(k, nt); } catch (e) { /* ignore */ }
    });
  }

  // ---------------------------------------------------------------- phone tab bar (built from the top-bar links)
  const ICON = {
    home: '<path d="M4 11 12 4.5 20 11v9h-5.5v-5.5h-5V20H4z"/>',
    topics: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.8" cy="6.5" r="1.1"/><circle cx="4.8" cy="12" r="1.1"/><circle cx="4.8" cy="17.5" r="1.1"/>',
    sheet: '<path d="M7 3.5h7l4 4V20.5H7z"/><path d="M14 3.5v4h4M10 12h5M10 15.5h5"/>',
    quiz: '<circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.6a2.4 2.4 0 1 1 3.3 2.2c-.7.3-1 .8-1 1.5v.5M12 16.8v.2"/>',
    practice: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    exam: '<path d="M6 3.5h9l3 3v14H6z"/><path d="m9 12.5 2 2 4-4"/>',
    cards: '<rect x="3.5" y="7" width="13" height="13" rx="2"/><path d="M7.5 7V5a1.5 1.5 0 0 1 1.5-1.5h10A1.5 1.5 0 0 1 20.5 5v10a1.5 1.5 0 0 1-1.5 1.5h-2.5"/>',
    print: '<path d="M7 8V3.5h10V8M7 17H4v-7.5h16V17h-3"/><path d="M7 14h10v6.5H7z"/>',
  };
  const svgIcon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ICON.sheet}</svg>`;
  function buildTabbar() {
    if (document.querySelector('.tabbar')) return;
    const links = [...document.querySelectorAll('.topbar .top-link[data-tab]')].slice(0, 3);
    const nav = document.createElement('nav');
    nav.className = 'tabbar';
    nav.setAttribute('aria-label', 'Sections');
    nav.innerHTML = `<a class="tab" href="#/">${svgIcon('home')}<span>Home</span></a><button type="button" class="tab" id="tab-topics">${svgIcon('topics')}<span>Topics</span></button>`
      + links.map((a) => `<a class="tab" href="${a.getAttribute('href')}">${svgIcon(a.dataset.tab)}<span>${a.dataset.label || a.textContent.trim()}</span></a>`).join('');
    document.body.appendChild(nav);
    nav.querySelector('#tab-topics').addEventListener('click', () => document.body.classList.toggle('nav-open'));
  }

  document.addEventListener('DOMContentLoaded', () => {
    Store.load();
    indexCourse();
    initTheme();
    buildTabbar();
    document.getElementById('navtoggle').addEventListener('click', () => document.body.classList.toggle('nav-open'));
    window.addEventListener('hashchange', route);
    route();
    // KaTeX fonts change label widths once loaded: tidy the figures again
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { const m = document.getElementById('main'); if (window.declutter) window.declutter(m); fitMath(m); });
  });

  window.Engine = { mdToHtml, rich, renderMath, Store, LESSONS, BYID, texInline };
})();
