/* print-exam.js — an exam as a paper (index.html?print=<lesson id>) or its answer key (&key=1).
   Used to build pdf/<id>.pdf and pdf/<id>-key.pdf with headless Edge; also works from a browser's Print.
   Adapted from ece329/js/print-exam.js. */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search), id = q.get('print');
  if (!id) return;
  const KEY = q.get('key') === '1';
  const strip = (s) => String(s || '').replace(/\[([^\]]+)\]\(#[^)]*\)/g, '$1');
  const pts = (s) => { const m = /(\d+)\s*pts?/.exec(s.src || ''); return m ? +m[1] : 5; };

  function render() {
    const E = window.Engine, l = E.BYID.get(id);
    if (!l) { document.body.textContent = `No exam ${id}`; return; }
    const reads = l.steps.filter((s) => s.t === 'read'), figHtml = (s) => (s.figHtml ? `<figure class="fig">${s.figHtml}</figure>` : '');
    let h = `<header class="px-head"><div class="px-kicker">ACE 300 · Intermediate Applied Microeconomics${KEY ? ' · Answer key' : ''}</div><h1>${l.title}</h1>`;
    h += KEY ? '' : `<div class="px-rules">${E.mdToHtml(strip(reads[0].md))}</div><div class="px-name">Name: <span></span></div>`;
    h += '</header>';
    if (KEY) {
      const mcs = l.steps.filter((s) => s.mcq);
      h += `<table class="px-quick"><tr>${mcs.map((s, i) => `<th>${/\(([a-e])\)/.test(s.src) ? `1${/\(([a-e])\)/.exec(s.src)[1]}` : i + 1}</th>`).join('')}</tr><tr>${mcs.map((s) => `<td>${'ABCD'[s.parts[0].a]}</td>`).join('')}</tr></table>`;
    }
    let first = true;
    for (const s of l.steps) {
      if (s.t === 'read') {
        if (first) { first = false; continue; }
        const head = /^### ([^\n]+)/.exec(s.md);
        h += `<h2${!KEY && /Written/.test(s.md) ? ' class="px-new"' : ''}>${head ? head[1] : ''}</h2>`;
      } else if (s.t === 'prob' && s.mcq) {
        const pt = s.parts[0];
        h += `<section class="px-prob px-mc"><div class="px-src">${s.src}</div><div class="px-q">${E.rich(strip(s.q), s.figs)}</div>${figHtml(s)}`;
        h += `<ol class="px-opts" type="A">${pt.mc.map((o, j) => `<li${KEY && j === pt.a ? ' class="on"' : ''}>${E.mdToHtml(String(o))}</li>`).join('')}</ol>`;
        if (KEY) h += `<div class="px-sol">${E.rich(s.sol)}</div>`;
        h += '</section>';
      } else if (s.t === 'prob') {
        h += `<section class="px-prob px-wr"><div class="px-src">${s.src}${s.title ? ` · ${s.title}` : ''}</div><div class="px-q">${E.rich(strip(s.q), s.figs)}</div>${figHtml(s)}`;
        h += KEY ? `<div class="px-sol"><div class="px-h">Solution</div>${E.rich(s.sol, s.figs)}</div>` : '<div class="px-work"></div>';
        h += '</section>';
      }
    }
    const root = document.createElement('div');
    root.id = 'px';
    root.innerHTML = h;
    document.body.innerHTML = '';
    document.body.className = 'px-body' + (KEY ? ' px-key' : '');
    document.documentElement.dataset.theme = 'light';
    document.body.appendChild(root);
    root.querySelectorAll('.px-opts li > p').forEach((p) => p.replaceWith(...p.childNodes));
    document.title = `ACE 300 ${l.title}${KEY ? ' answer key' : ''}`;
    const go = () => { E.renderMath(root); document.body.dataset.ready = '1'; };
    if (window.renderMathInElement) go(); else window.addEventListener('load', go);
  }
  document.addEventListener('DOMContentLoaded', () => setTimeout(render, 0));
})();
