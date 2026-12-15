/* ACE 300 — the final-exam site. The earlier study material lives in archive.html (with content/site.js). */
(function () {
  'use strict';
  COURSE.meta = {
    name: 'ACE 300', key: 'ace300', shuffle: false, current: 'final', title: 'ACE 300 Final',
    eyebrow: 'Intermediate Applied Microeconomics',
    howto: 'Type numbers, fractions like <code>2/3</code>, or formulas such as <code>60 - q2/2</code>. Answers within 1% count. Your answers and progress save automatically in this browser.<br><br><a class="archive-link" href="archive.html">Earlier study material</a>',
  };
  C.exam({
    id: 'final', title: 'Final', when: 'Wed Dec 16, 7:00–10:00 pm, 1100 Wymer Hall', date: '2026-12-16T19:00:00-06:00',
    blurb: '180 minutes, 120 points: 15 multiple-choice questions (30 points) and 15 written questions (90 points).',
    sheet: 'sheet',
  });
})();
