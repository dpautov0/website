/* exam-page.js — what an exam page needs beyond the shared engine:
   1. a bar at the top with the PDF paper, the PDF answer key, and "Start over";
   2. saved answers: everything typed or selected comes back after a reload (this browser only).
   Solved questions are tracked by the engine itself. */
(function () {
  'use strict';
  const KEY = 'ace300.drafts.v1';
  let D = {};
  try { D = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* private mode */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* ignore */ } };
  const here = () => { const m = /^#\/l\/([\w-]+)$/.exec(location.hash); return m ? m[1] : null; };

  // ---------------------------------------------------------------- the bar
  const exams = COURSE.units.flatMap((u) => u.lessons).filter((l) => l.fin);
  exams.forEach((l) => l.steps.unshift({
    t: 'widget',
    html: `<div class="xbar"><a class="btn" href="pdf/${l.id}.pdf" target="_blank" rel="noopener">PDF exam</a><a class="btn" href="pdf/${l.id}-key.pdf" target="_blank" rel="noopener">PDF answer key</a><button type="button" class="btn subtle xbar-reset">Start over</button><span class="xbar-ask" hidden>Clear every answer on this exam? <button type="button" class="btn danger xbar-yes">Clear</button> <button type="button" class="btn subtle xbar-no">Keep</button></span></div>`,
    init(el) {
      const ask = el.querySelector('.xbar-ask');
      el.querySelector('.xbar-reset').addEventListener('click', () => { ask.hidden = false; });
      el.querySelector('.xbar-no').addEventListener('click', () => { ask.hidden = true; });
      el.querySelector('.xbar-yes').addEventListener('click', () => {
        delete D[l.id]; save();
        const S = Engine.Store;
        l.steps.forEach((s) => { if (s.key) delete S.s.done[s.key]; });
        S.save();
        location.reload();
      });
    },
  }));

  // ---------------------------------------------------------------- saved answers
  const main = document.getElementById('main');
  const spot = (node) => {
    const part = node.closest('.part'), prob = node.closest('.prob'), id = here();
    return part && prob && id ? [id, `${prob.querySelector('.p-num').textContent}.${part.dataset.part}`, part] : null;
  };
  main.addEventListener('input', (ev) => {
    const inp = ev.target.matches && ev.target.matches('input.ans') ? ev.target : null, at = inp && spot(inp);
    if (!at) return;
    const v = inp._mf ? inp._mf.value : inp.value, d = D[at[0]] = D[at[0]] || {};
    if (v) d[at[1]] = v; else delete d[at[1]];
    save();
  });
  main.addEventListener('click', (ev) => {
    const o = ev.target.closest && ev.target.closest('.opt'), at = o && spot(o);
    if (at) { (D[at[0]] = D[at[0]] || {})[at[1]] = +o.dataset.j; save(); return; }
    if (ev.target.id === 'reset-yes') { D = {}; save(); }
  }, true);

  function restore() {
    const id = here(), d = id && D[id];
    if (!d) return;
    main.querySelectorAll('.prob').forEach((p) => {
      const num = p.querySelector('.p-num').textContent;
      p.querySelectorAll('.part').forEach((part) => {
        const v = d[`${num}.${part.dataset.part}`];
        if (v === undefined || part.dataset.back) return;
        part.dataset.back = '1';
        if (typeof v === 'number') { const o = part.querySelector(`.opt[data-j="${v}"]`); if (o) o.classList.add('sel'); return; }
        const inp = part.querySelector('input.ans');
        if (!inp) return;
        if (inp._mf) { inp._mf.value = v; inp.value = MathInput.latexToExpr(v); } else inp.value = v;
      });
    });
  }
  new MutationObserver(restore).observe(main, { childList: true });
})();
