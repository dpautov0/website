/* final-kit.js — question builders for the ACE 300 final. FX.<type>(numbers) returns one exam question: the wording, the
   answer boxes, and a worked solution, all computed from the numbers, so the question, the key and the checker agree.
   Types: game, iesds, cournot, cartel, diff, mcShort, mcLong, cobb, compSub, budget, slutsky, market, surplus, costMin,
   costFn, shutdown, longRun, monoTax, natMono, support.   FX.exam(...) assembles a 30-question final. */
(function () {
  'use strict';
  const T = String.raw;
  const FX = window.FX = {};

  // ---------------------------------------------------------------- numbers
  const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a));
  const frac = (v) => { for (let d = 1; d <= 400; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-7) return [Math.round(v * d), d]; return null; };
  const group = (s) => s.replace(/^(-?)(\d+)/, (_, m, i) => m + (i.length > 4 ? i.replace(/\B(?=(\d{3})+$)/g, '{,}') : i));
  // print inside math: whole number, short decimal, fraction, then a rounded decimal
  const n = (v) => {
    if (Math.abs(v) < 1e-12) return '0';
    const c = Math.round(v * 1000) / 1000;
    if (near(c, v)) return group(String(c));
    const f = frac(v);
    if (f && f[1] <= 60) return `${v < 0 ? '-' : ''}\\tfrac{${Math.abs(f[0])}}{${f[1]}}`;
    return group(String(Math.round(v * 100) / 100));
  };
  const d2 = (v) => group(String(Math.round(v * 100) / 100));
  const approx = (v) => (near(Math.round(v * 100) / 100, v) ? `= ${d2(v)}` : `\\approx ${d2(v)}`);
  const usd = (v) => `${v < 0 ? '-' : ''}\\$${Math.abs(v).toLocaleString('en-US').replace(/,/g, '{,}')}`;
  const e = (v) => { const f = frac(v); return f ? `(${f[0]}/${f[1]})` : `(${v})`; };   // for the checker
  const co = (c, x) => (near(c, 1) ? x : near(c, -1) ? `-${x}` : `${n(c)}${x}`);        // 1q -> q
  const poly = (...t) => {                                                              // [[coefficient, 'q^2'], ...]
    const s = t.filter(([c]) => !near(c, 0)).map(([c, x]) => `${c < 0 ? '-' : '+'} ${x ? co(Math.abs(c), x) : n(Math.abs(c))}`).join(' ');
    return s.startsWith('+ ') ? s.slice(2) : s.startsWith('- ') ? '-' + s.slice(2) : s || '0';
  };
  const times = (b) => (near(b, 1) ? '' : n(b));                                        // 1(5) -> (5)
  Object.assign(FX, { n, d2, poly });

  const N = (lbl, ans) => ({ lbl, ans, tol: { rel: 0.01, abs: 0.006 } });
  const X = (lbl, expr, vars) => ({ lbl, expr, vars });
  const M = (lbl, mc, a, why) => ({ lbl, mc, a, why: why || mc.map(() => null), fixed: true });
  const L = (p, t) => `\\text{(${p}) }${t}`;
  const V = [1, 9];
  const pt = (c) => `[${c} pt${c === 1 ? '' : 's'}]`;
  Object.assign(FX, { N, X, M, L });
  const fig = (svg, cap) => ({ g: { svg, cap } });

  // ---------------------------------------------------------------- game theory
  const table = (A, B, r, c, pay) => [`| ${A} / ${B} | ${c.join(' | ')} |`, `|---|${c.map(() => '---|').join('')}`,
    ...r.map((x, i) => `| **${x}** | ${pay[i].map((p) => `(${p[0]}, ${p[1]})`).join(' | ')} |`)].join('\n');
  FX.table = table;
  function solve(r, c, pay) {
    const br1 = c.map((_, j) => { const v = r.map((__, i) => pay[i][j][0]); return v.indexOf(Math.max(...v)); });
    const br2 = r.map((_, i) => { const v = pay[i].map((p) => p[1]); return v.indexOf(Math.max(...v)); });
    const dom1 = br1.every((x) => x === br1[0]) ? br1[0] : -1, dom2 = br2.every((x) => x === br2[0]) ? br2[0] : -1;
    const ne = [];
    r.forEach((_, i) => c.forEach((__, j) => { if (br1[j] === i && br2[i] === j) ne.push([i, j]); }));
    return { br1, br2, dom1, dom2, ne };
  }
  FX.solveGame = solve;

  FX.game = (o) => {
    const { A, B, r, pay } = o, c = o.c || r, s = solve(r, c, pay);
    const cell = ([i, j]) => `(${r[i]}, ${c[j]})`;
    const tot = (x) => pay[x[0]][x[1]][0] + pay[x[0]][x[1]][1];
    const cells = [[0, 0], [0, 1], [1, 0], [1, 1]], best = Math.max(...cells.map(tot)), joint = cells.filter((x) => tot(x) === best);
    const ne0 = s.ne[0];
    const both = ne0 ? cells.filter((x) => pay[x[0]][x[1]].every((v, i) => v > pay[ne0[0]][ne0[1]][i])) : [];
    const pd = s.dom1 >= 0 && s.dom2 >= 0 && both.length > 0, coop = both[0];
    const opts = cells.map((x) => `${cell(x)} only`).concat(`${cell([0, 0])} and ${cell([1, 1])}`, `${cell([0, 1])} and ${cell([1, 0])}`, 'none');
    const a = s.ne.length === 0 ? 6 : s.ne.length === 1 ? cells.findIndex((x) => x[0] === ne0[0] && x[1] === ne0[1]) : (ne0[1] === 0 ? 4 : 5);
    const domText = (who, d, act) => `${who}: ${d < 0 ? 'none, because the best response changes with the rival’s action' : `**${act[d]}** is dominant`}`;
    return {
      title: o.title || 'Simultaneous game',
      q: T`${o.story} Payoffs are listed as (${A}, ${B}).

${table(A, B, r, c, pay)}

**(a)** ${pt(2)} For each action of the rival, find each player's best response.

**(b)** ${pt(1)} Does either player have a dominant strategy? If so, which?

**(c)** ${pt(2)} Find all pure-strategy Nash equilibria, or explain why none exist.

**(d)** ${pt(1)} Compare the equilibrium outcome(s) with the outcome that maximizes the players' combined payoff. Is this a prisoners' dilemma? Explain each player's incentive to change strategy.`,
      parts: [
        ...c.map((y, j) => M(`(a) If ${B} plays ${y}, ${A}’s best response is`, r, s.br1[j])),
        ...r.map((y, i) => M(`(a) If ${A} plays ${y}, ${B}’s best response is`, c, s.br2[i])),
        M(`(b) ${A}’s dominant strategy`, [...r, 'none'], s.dom1 < 0 ? 2 : s.dom1), M(`(b) ${B}’s dominant strategy`, [...c, 'none'], s.dom2 < 0 ? 2 : s.dom2),
        M('(c) Pure-strategy Nash equilibria', opts, a),
        N(L('d', '\\text{highest combined payoff}'), best), M('(d) Is this a prisoners’ dilemma?', ['yes', 'no'], pd ? 0 : 1),
      ],
      sol: T`**(a)** Hold the rival's action fixed and compare your own payoffs.

${c.map((y, j) => `- If ${B} plays ${y}: ${A} compares ${pay[0][j][0]} (${r[0]}) with ${pay[1][j][0]} (${r[1]}), so ${A} plays **${r[s.br1[j]]}**.`).join('\n')}
${r.map((y, i) => `- If ${A} plays ${y}: ${B} compares ${pay[i][0][1]} (${c[0]}) with ${pay[i][1][1]} (${c[1]}), so ${B} plays **${c[s.br2[i]]}**.`).join('\n')}

**(b)** A dominant strategy is a best response to every rival action. ${domText(A, s.dom1, r)}. ${domText(B, s.dom2, c)}.

**(c)** A Nash equilibrium is a cell where both players are best responding. ${s.ne.length ? `${s.ne.length > 1 ? 'There are two' : 'There is one'}: ${s.ne.map((x) => `**${cell(x)}** with payoffs (${pay[x[0]][x[1]].join(', ')})`).join(' and ')}.` : 'No cell satisfies this: in every cell at least one player wants to switch. **There is no pure-strategy Nash equilibrium.**'}

**(d)** The highest combined payoff is ${best}, at ${joint.map(cell).join(' and ')}. ${pd ? `Both players prefer ${cell(coop)} to the equilibrium, but each gains by leaving it alone: ${A} would earn ${pay[1 - coop[0]][coop[1]][0]} instead of ${pay[coop[0]][coop[1]][0]}. Both follow dominant strategies and both end up worse off. **Yes, this is a prisoners’ dilemma.**` : `**Not a prisoners’ dilemma.** That requires both players to have a dominant strategy and to be worse off at the resulting equilibrium than at another cell. ${!s.ne.length ? 'Here there is no pure-strategy equilibrium at all, so someone always gains by switching.' : s.ne.length > 1 ? 'Here there are two equilibria and no dominant strategies: the problem is coordination, and neither player gains by leaving an equilibrium alone.' : both.length ? `Here both players would be better off at ${cell(both[0])}, but only one of them has a dominant strategy. The equilibrium holds because neither player gains by switching alone.` : 'At the equilibrium here, neither player gains by switching alone, and no other cell is better for both.'}`}`,
    };
  };

  FX.iesds = (o) => {
    const { A, B, r, c, pay } = o, s = solve(r, c, pay), w = o.who || 0;
    const R0 = r.map((_, i) => i), C0 = c.map((_, i) => i);
    const domBy = (who, i, R, Cc) => (who === 0 ? R : Cc).find((x) => x !== i && (who === 0 ? Cc.every((j) => pay[x][j][0] > pay[i][j][0]) : R.every((j) => pay[j][x][1] > pay[j][i][1])));
    let R = R0.slice(), Cc = C0.slice();
    const steps = [];
    for (;;) {
      let hit = null;
      for (const who of [0, 1]) { for (const i of (who ? Cc : R)) { const x = domBy(who, i, R, Cc); if (x !== undefined) { hit = [who, i, x]; break; } } if (hit) break; }
      if (!hit) break;
      const [who, i, x] = hit;
      const cmp = (who ? R : Cc).map((j) => (who ? `${pay[j][x][1]} > ${pay[j][i][1]}` : `${pay[x][j][0]} > ${pay[i][j][0]}`)).join(', ');
      steps.push(`${who ? B : A}’s **${(who ? c : r)[i]}** is strictly dominated by ${(who ? c : r)[x]} ($${cmp}$). Remove it.`);
      if (who) Cc = Cc.filter((z) => z !== i); else R = R.filter((z) => z !== i);
    }
    if (R.length !== 1 || Cc.length !== 1 || s.ne.length !== 1) throw new Error('iesds: game does not reduce to one cell');
    const all = [...R0.map((i) => [0, i]), ...C0.map((i) => [1, i])];
    const isD = ([who, i]) => domBy(who, i, R0, C0) !== undefined, nm = ([who, i]) => `${who ? B : A}’s ${(who ? c : r)[i]}`;
    const yes = all.filter(isD)[0], opts = all.filter((x) => x === yes || !isD(x));
    const [i, j] = s.ne[0], P = pay[i][j];
    const others = (w ? C0.filter((x) => x !== j).map((x) => [c[x], pay[i][x][1]]) : R0.filter((x) => x !== i).map((x) => [r[x], pay[x][j][0]]));
    return {
      title: 'Dominated strategies and equilibrium',
      q: T`${o.story} Payoffs are (${A}, ${B}).

${table(A, B, r, c, pay)}

**(a)** ${pt(2)} Use iterated elimination of strictly dominated strategies. At each step, state which strategy is removed, for which player, and which strategy dominates it.

**(b)** ${pt(1)} Which strategies survive?

**(c)** ${pt(2)} Find all pure-strategy Nash equilibria of the original game by marking best responses.

**(d)** ${pt(1)} At the equilibrium, explain in one sentence why ${w ? B : A} has no incentive to change strategy.`,
      parts: [
        M('(a) Which strategy is strictly dominated in the full game?', opts.map(nm), opts.indexOf(yes)),
        M(`(b) ${A}’s surviving strategy`, r, R[0]), M(`(b) ${B}’s surviving strategy`, c, Cc[0]),
        M('(c) Number of pure-strategy Nash equilibria', ['0', '1', '2', '3'], 1),
        N(L('c', `\\text{${A}'s equilibrium payoff}`), P[0]), N(L('c', `\\text{${B}'s equilibrium payoff}`), P[1]),
        N(L('d', `\\text{${w ? B : A}'s best payoff from switching alone}`), Math.max(...others.map((x) => x[1]))),
      ],
      sol: T`**(a)** A strategy is strictly dominated if another strategy pays strictly more against every remaining rival strategy. Remove one at a time and check again.

${steps.map((x, z) => `${z + 1}. ${x}`).join('\n')}

Other orders are fine: the surviving strategies do not depend on the order.

**(b)** ${A}: **${r[R[0]]}**. ${B}: **${c[Cc[0]]}**.

**(c)** Best responses in the original game. ${A}: ${c.map((y, z) => `${r[s.br1[z]]} against ${y}`).join(', ')}. ${B}: ${r.map((y, z) => `${c[s.br2[z]]} against ${y}`).join(', ')}. The only cell where both are best responding is **(${r[i]}, ${c[j]})**, with payoffs (${P.join(', ')}).

**(d)** Holding ${w ? A : B} at ${w ? r[i] : c[j]}, ${w ? B : A} earns ${P[w]} in equilibrium and would earn ${others.map((x) => `${x[1]} from ${x[0]}`).join(' or ')}, so switching alone does not pay.`,
    };
  };

  // ---------------------------------------------------------------- oligopoly.  P = a - bQ, C_i = d q^2 + c q
  const cost = (f, q) => poly([f.d, `${q}^2`], [f.c, q]);
  const mcOf = (f, q) => poly([f.c, ''], [2 * f.d, q]);
  function cour(o) {
    const { a, f } = o, b = o.b || 1, D = f.map((x) => 2 * b + 2 * x.d), I = f.map((x) => a - x.c);
    const q1 = (I[0] - b * I[1] / D[1]) / (D[0] - b * b / D[1]), q2 = (I[1] - b * q1) / D[1];
    const Q = q1 + q2, P = a - b * Q, C = (i, q) => f[i].d * q * q + f[i].c * q;
    return { a, b, f, D, I, q: [q1, q2], Q, P, C, pi: [P * q1 - C(0, q1), P * q2 - C(1, q2)] };
  }
  FX.cour = cour;
  const brTex = (s, i) => `${n(s.I[i] / s.D[i])} - ${co(s.b / s.D[i], `q_${2 - i}`)}`;
  FX.cournot = (o) => {
    const s = cour(o), { a, b, f, q } = s, br = (i) => `(${s.I[i]} - ${s.b}*q${2 - i})/${s.D[i]}`;
    const same = near(q[0], q[1]), big = q[0] > q[1] ? 0 : 1;
    return {
      title: 'Cournot competition',
      q: T`${o.story || 'Two firms produce a homogeneous good and choose quantities simultaneously (Cournot).'} Inverse market demand is

$$P(Q) = ${a} - ${co(b, 'Q')}, \qquad Q = q_1 + q_2.$$

The firms' cost functions are

$$C_1(q_1) = ${cost(f[0], 'q_1')}, \qquad C_2(q_2) = ${cost(f[1], 'q_2')}.$$

**(a)** ${pt(2)} Write Firm 1's profit function and derive its best-response function $q_1 = b_1(q_2)$.

**(b)** ${pt(1)} Derive Firm 2's best-response function $q_2 = b_2(q_1)$.

**(c)** ${pt(2)} Solve for the Nash–Cournot quantities, total output, and the market price.

**(d)** ${pt(1)} Calculate each firm's profit. Briefly explain why ${same ? 'the firms produce the same amount' : 'one firm produces more'}.`,
      parts: [X(L('a', 'b_1(q_2)'), br(0), { q2: V }), X(L('b', 'b_2(q_1)'), br(1), { q1: V }), N(L('c', 'q_1^*'), q[0]), N(L('c', 'q_2^*'), q[1]), N(L('c', 'Q^*'), s.Q), N(L('c', 'P^*'), s.P), N(L('d', '\\pi_1'), s.pi[0]), N(L('d', '\\pi_2'), s.pi[1]),
        M(`(d) ${same ? 'They produce the same amount because' : `Firm ${big + 1} produces more because`}`, same ? ['they have identical costs and face the same demand', 'the law requires equal shares', 'they maximize joint profit'] : ['it has the lower marginal cost over the relevant range', 'it moves first', 'it faces a higher market price'], 0)],
      sol: T`**(a)** $\pi_1 = (${a} - ${co(b, 'q_1')} - ${co(b, 'q_2')})q_1 - (${cost(f[0], 'q_1')})$. Hold $q_2$ fixed and differentiate. The firm's own coefficient doubles in marginal revenue; the rival's does not.

$$MR_1 = ${a} - ${co(2 * b, 'q_1')} - ${co(b, 'q_2')}, \qquad MC_1 = ${mcOf(f[0], 'q_1')}$$

Set $MR_1 = MC_1$: $${co(s.D[0], 'q_1')} = ${n(s.I[0])} - ${co(b, 'q_2')}$, so $q_1 = ${brTex(s, 0)}$.

**(b)** The same steps with $MC_2 = ${mcOf(f[1], 'q_2')}$ give $q_2 = ${brTex(s, 1)}$.

**(c)** Substitute one best response into the other:

$$q_1^* = ${n(q[0])}, \quad q_2^* = ${n(q[1])}, \quad Q^* = ${n(s.Q)}, \quad P^* = ${a} - ${times(b)}(${n(s.Q)}) = ${n(s.P)}$$

**(d)** $\pi_1 = ${n(s.P)}(${n(q[0])}) - ${n(s.C(0, q[0]))} = ${n(s.pi[0])}$ and $\pi_2 = ${n(s.P)}(${n(q[1])}) - ${n(s.C(1, q[1]))} = ${n(s.pi[1])}$. ${same ? 'Costs are identical and both face the same demand, so the equilibrium is symmetric.' : `Firm ${big + 1} has the lower marginal cost over the relevant range, so it produces more and earns more.`}`,
    };
  };

  FX.cartel = (o) => {
    const s = cour(o), { a, b, f } = s, ch = o.cheat || 0, MR = `${a} - ${co(2 * b, 'Q')}`;
    let Q, q, why, parts0, segs;
    const rising = f.map((x) => x.d > 0);
    if (!rising[0] && !rising[1]) {
      const lo = f[0].c < f[1].c ? 0 : 1, jm = f[lo].c; Q = (a - jm) / (2 * b); q = lo ? [0, Q] : [Q, 0];
      why = `Both marginal costs are constant and Firm ${lo + 1}’s is lower, so Firm ${lo + 1} makes every unit and Firm ${2 - lo} shuts down. Joint $MC(Q) = ${jm}$ at every output.`;
      parts0 = [M('(a) Cost-minimizing allocation', [`Firm ${lo + 1} makes everything`, 'each firm makes half', `Firm ${2 - lo} makes everything`], 0), N(L('a', 'MC(Q)'), jm)];
      segs = `$${MR} = ${jm}$, so $Q = ${n(Q)}$.`;
    } else if (rising[0] && rising[1]) {
      if (!near(f[0].c, f[1].c)) throw new Error('cartel: rising costs need a common intercept');
      const c = f[0].c, g = 1 / (1 / (2 * f[0].d) + 1 / (2 * f[1].d)), J = poly([c, ''], [g, 'Q']); Q = (a - c) / (2 * b + g); const jm = c + g * Q; q = f.map((x) => (jm - c) / (2 * x.d));
      const z = (i) => { const k = 2 * f[i].d, t = c ? `(MC - ${n(c)})` : 'MC'; return near(k, 1) ? (c ? `MC - ${n(c)}` : 'MC') : `${t}/${n(k)}`; };
      why = `Both marginal costs rise, so the cheapest split equalizes them: $MC_1 = MC_2 = MC$. Then $q_1 = ${z(0)}$ and $q_2 = ${z(1)}$. Add the two and solve for $MC$: joint $MC(Q) = ${J}$.`;
      parts0 = [M('(a) Cost-minimizing rule', ['$MC_1 = MC_2$', '$q_1 = q_2$ always', 'the lower-cost firm makes everything'], 0), X(L('a', 'MC(Q)'), `${c} + ${e(g)}*Q`, { Q: [5, 60] })];
      segs = `$${MR} = ${J}$, so $Q = ${n(Q)}$. Joint $MC = ${n(jm)}$, which gives $q_1 = ${n(q[0])}$ and $q_2 = ${n(q[1])}$.`;
    } else {
      const h = rising[0] ? 0 : 1, K = f[1 - h].c, g = f[h], sw = (K - g.c) / (2 * g.d), m = (a - g.c) / (2 * b + 2 * g.d), Qh = (a - K) / (2 * b);
      if (!(sw > 0 && Qh > sw)) throw new Error('cartel: the flat segment must bind');
      Q = Qh; q = h ? [Q - sw, sw] : [sw, Q - sw];
      why = `Firm ${h + 1}’s first units are cheaper (its marginal cost starts at $${n(g.c)}$, below $${n(K)}$), so Firm ${h + 1} produces first until its marginal cost reaches $${n(K)}$: $${mcOf(g, `q_${h + 1}`)} = ${n(K)}$ gives $q_${h + 1} = ${n(sw)}$. Firm ${2 - h} makes every unit after that.

$$MC(Q) = \\begin{cases} ${mcOf(g, 'Q')}, & Q \\le ${n(sw)} \\\\ ${n(K)}, & Q > ${n(sw)} \\end{cases}$$`;
      parts0 = [M('(a) Which firm makes the first units?', ['Firm 1', 'Firm 2'], h), N(L('a', '\\text{joint MC becomes flat at }Q'), sw), N(L('a', 'MC(Q)\\text{ beyond that point}'), K)];
      segs = `First segment: $${MR} = ${mcOf(g, 'Q')}$ gives $Q = ${n(m)}$, outside $Q \\le ${n(sw)}$, so reject it. Second segment: $${MR} = ${n(K)}$ gives $Q = ${n(Q)}$, which is valid.`;
    }
    const P = a - b * Q, pi = P * Q - s.C(0, q[0]) - s.C(1, q[1]), cp = s.pi[0] + s.pi[1], dev = (s.I[ch] - b * q[1 - ch]) / s.D[ch];
    if (Math.abs(f[ch].d * 2 * q[ch] + f[ch].c - (a - 2 * b * q[ch] - b * q[1 - ch])) < 1e-9) throw new Error('cartel: no incentive to cheat');
    return {
      title: 'The same firms form a cartel',
      q: T`The two firms from the previous question (inverse demand $P = ${a} - ${co(b, 'Q')}$, with $MC_1 = ${mcOf(f[0], 'q_1')}$ and $MC_2 = ${mcOf(f[1], 'q_2')}$) now form a cartel and choose outputs to maximize joint profit.

**(a)** ${pt(2)} To produce any total output at minimum cost, how should the cartel allocate production? Write the joint marginal cost $MC(Q)$, piecewise if needed.

**(b)** ${pt(2)} Find the cartel's total output and the market price.

**(c)** ${pt(1)} Find each firm's output and the cartel's joint profit.

**(d)** ${pt(1)} Compare total output, price, and combined profit with the Cournot outcome. Does Firm ${ch + 1} have an incentive to cheat? How could monitoring help?`,
      parts: [...parts0, N(L('b', 'Q'), Q), N(L('b', 'P'), P), N(L('c', 'q_1'), q[0]), N(L('c', 'q_2'), q[1]), N(L('c', '\\text{joint profit}'), pi), N(L('d', '\\text{gain in combined profit over Cournot}'), pi - cp),
        N(L('d', `\\text{Firm ${ch + 1}'s best output if its rival keeps the quota}`), dev),
        M('(d) Monitoring helps because it', ['lets members detect and punish overproduction', 'lowers marginal cost', 'raises market demand'], 0)],
      sol: T`**(a)** Always make the next unit at the firm with the lower marginal cost. If both firms produce, their marginal costs must be equal. ${why}

**(b)** The cartel behaves like a monopolist: set market $MR = ${MR}$ equal to joint marginal cost. ${segs} The price is $P = ${a} - ${times(b)}(${n(Q)}) = ${n(P)}$.

**(c)** $q_1 = ${n(q[0])}$ and $q_2 = ${n(q[1])}$. Joint profit $= ${n(P)}(${n(Q)}) - ${n(s.C(0, q[0]))} - ${n(s.C(1, q[1]))} = ${n(pi)}$.

**(d)** Cournot had $Q = ${n(s.Q)}$, $P = ${n(s.P)}$, and combined profit $${n(cp)}$. The cartel produces less, charges more, and earns $${n(pi - cp)}$ more. If the rival stays at $${n(q[1 - ch])}$, Firm ${ch + 1}'s best response is $${n(dev)}$, above its quota of $${n(q[ch])}$. So yes, it wants to cheat: at the quota its own marginal revenue exceeds its marginal cost, because it ignores the lower price its rival receives. Monitoring lets members detect and punish extra output, which makes the agreement easier to keep.`,
    };
  };

  FX.diff = (o) => {                                                                    // P_i = a_i - s q_i - r q_j
    const { a, s, r, c } = o, I = [a[0] - c[0], a[1] - c[1]], D = 2 * s, q1 = (D * I[0] - r * I[1]) / (D * D - r * r), q2 = (I[1] - r * q1) / D;
    const P = [a[0] - s * q1 - r * q2, a[1] - s * q2 - r * q1], pi = [(P[0] - c[0]) * q1, (P[1] - c[1]) * q2];
    const bt = (i) => `${n(I[i] / D)} - ${co(r / D, `q_${2 - i}`)}`;
    return {
      title: 'Differentiated products',
      q: T`${o.story} The firms sell differentiated products and choose quantities simultaneously. Their inverse demands are

$$P_1 = ${a[0]} - ${co(s, 'q_1')} - ${co(r, 'q_2')}, \qquad P_2 = ${a[1]} - ${co(s, 'q_2')} - ${co(r, 'q_1')},$$

and marginal costs are constant: $MC_1 = ${c[0]}$ and $MC_2 = ${c[1]}$, with no fixed costs.

**(a)** ${pt(2)} Find Firm 1's marginal revenue and its best-response function.

**(b)** ${pt(1)} Find Firm 2's best-response function.

**(c)** ${pt(2)} Solve for the equilibrium quantities and each firm's price. Why are there two prices instead of one market price?

**(d)** ${pt(1)} Calculate each firm's profit. If the products became less substitutable (the rival's coefficient fell), what would happen to each firm's best response?`,
      parts: [X(L('a', 'MR_1'), `${a[0]} - ${2 * s}*q1 - ${r}*q2`, { q1: V, q2: V }), X(L('a', 'b_1(q_2)'), `(${I[0]} - ${r}*q2)/${D}`, { q2: V }), X(L('b', 'b_2(q_1)'), `(${I[1]} - ${r}*q1)/${D}`, { q1: V }),
        N(L('c', 'q_1^*'), q1), N(L('c', 'q_2^*'), q2), N(L('c', 'P_1'), P[0]), N(L('c', 'P_2'), P[1]), N(L('d', '\\pi_1'), pi[0]), N(L('d', '\\pi_2'), pi[1]),
        M('(d) With less substitutable products, each firm’s best response', ['responds less to the rival’s output', 'responds more to the rival’s output', 'does not change'], 0)],
      sol: T`**(a)** $TR_1 = ${a[0]}q_1 - ${co(s, 'q_1^2')} - ${co(r, 'q_1q_2')}$, so $MR_1 = ${a[0]} - ${co(D, 'q_1')} - ${co(r, 'q_2')}$. Double the own-quantity coefficient; leave the rival's alone. Setting $MR_1 = ${c[0]}$ gives $q_1 = ${bt(0)}$.

**(b)** $MR_2 = ${a[1]} - ${co(D, 'q_2')} - ${co(r, 'q_1')} = ${c[1]}$ gives $q_2 = ${bt(1)}$.

**(c)** Solve the two together: $q_1^* = ${n(q1)}$ and $q_2^* = ${n(q2)}$. Then

$$P_1 = ${a[0]} - ${times(s)}(${n(q1)}) - ${times(r)}(${n(q2)}) = ${n(P[0])}, \qquad P_2 = ${a[1]} - ${times(s)}(${n(q2)}) - ${times(r)}(${n(q1)}) = ${n(P[1])}$$

The goods are not identical, so each firm faces its own demand curve and each good has its own price.

**(d)** $\pi_1 = (${n(P[0])} - ${c[0]})(${n(q1)}) = ${n(pi[0])}$ and $\pi_2 = (${n(P[1])} - ${c[1]})(${n(q2)}) = ${n(pi[1])}$. With a smaller cross coefficient, the rival's output lowers your price by less. Each best response is less sensitive to the rival, and for any positive rival output the firm produces more. Each firm has more market power.`,
    };
  };

  // ---------------------------------------------------------------- monopolistic competition.  P = a - s q, C = d q^2 + c q + F
  const atc = (o) => `${poly([o.d, 'q'], [o.c, ''])} + \\dfrac{${o.F}}{q}`;
  FX.mcShort = (o) => {
    const { a, s, d, c, F } = o, q = (a - c) / (2 * s + 2 * d), P = a - s * q, A = d * q + c + F / q, pi = (P - A) * q, up = pi > 0;
    return {
      title: 'Monopolistic competition: short run',
      q: T`${o.story || 'A firm in a monopolistically competitive market'} faces residual inverse demand and total cost

$$P(q) = ${a} - ${co(s, 'q')}, \qquad C(q) = ${poly([d, 'q^2'], [c, 'q'], [F, ''])}.$$

**(a)** ${pt(2)} Find the profit-maximizing quantity and price in the short run.

**(b)** ${pt(2)} Calculate average total cost at that quantity and the firm's economic profit.

**(c)** ${pt(1)} Will firms enter or exit in the long run? Explain how that changes this firm's residual demand.

**(d)** ${pt(1)} Name the three defining characteristics of monopolistic competition.`,
      parts: [N(L('a', 'q^*'), q), N(L('a', 'P^*'), P), N(L('b', 'ATC'), A), N(L('b', '\\pi'), pi), M('(c) In the long run', ['firms enter', 'firms exit', 'neither'], up ? 0 : 1), M('(c) The firm’s residual demand shifts', ['inward (left)', 'outward (right)'], up ? 0 : 1),
        M('(d) The three characteristics', ['many firms, differentiated products, free entry and exit', 'many firms, identical products, free entry and exit', 'few firms, differentiated products, entry barriers'], 0)],
      sol: T`**(a)** $MR = ${a} - ${co(2 * s, 'q')}$ (twice the slope of demand) and $MC = ${poly([c, ''], [2 * d, 'q'])}$. Setting them equal gives $q^* = ${n(q)}$. Read the price from demand: $P^* = ${a} - ${times(s)}(${n(q)}) = ${n(P)}$.

**(b)** $ATC(q) = ${atc(o)}$, so $ATC(${n(q)}) = ${n(A)}$. Profit $= (P - ATC)q = (${n(P)} - ${n(A)})(${n(q)}) = ${n(pi)}$.

**(c)** ${up ? 'Positive economic profit attracts **entry**. New firms sell close substitutes, so this firm’s residual demand shifts **inward** until economic profit is zero.' : 'Economic losses cause **exit**. The remaining firms pick up customers, so residual demand shifts **outward** until economic profit rises to zero.'}

**(d)** Many firms; differentiated products, so each firm faces downward-sloping demand; and free entry and exit, so long-run economic profit is zero.`,
    };
  };
  FX.mcLong = (o) => {
    const { s, d, c, F } = o, q = Math.sqrt(F / (s + d)), XX = c + 2 * (s + d) * q, P = XX - s * q, mc = c + 2 * d * q, qm = Math.sqrt(F / d);
    const qmT = near(qm, Math.round(qm * 1000) / 1000) ? n(qm) : `\\sqrt{${n(F / d)}} \\approx ${d2(qm)}`;
    return {
      title: 'Monopolistic competition: long run',
      q: T`Return to the firm in the previous question. In the long run, entry or exit changes the intercept of its residual demand but not its slope:

$$P(q) = X - ${co(s, 'q')}, \qquad C(q) = ${poly([d, 'q^2'], [c, 'q'], [F, ''])},$$

where $X$ is unknown.

**(a)** ${pt(2)} Write the two conditions that must hold in long-run equilibrium, in terms of $q$ and $X$.

**(b)** ${pt(2)} Solve them for the long-run output, the intercept $X$, and the price. Verify that profit is zero.

**(c)** ${pt(1)} Find the output that minimizes ATC. Does the firm have excess capacity? Compare $P$, $MC$, and $ATC$ at the long-run output.

**(d)** ${pt(1)} If fixed cost were higher, all else equal, would the market support more or fewer firms? Explain briefly.`,
      parts: [M('(a) The two conditions', ['$MR = MC$ and $P = ATC$', '$P = MC$ and $P = ATC$', '$MR = MC$ and $P = MC$'], 0), X(L('a', 'X\\text{ from }MR = MC'), `${c} + ${2 * (s + d)}*q`, { q: V }), N(L('b', 'q'), q), N(L('b', 'X'), XX), N(L('b', 'P'), P), N(L('c', 'q\\text{ at minimum ATC}'), qm), N(L('c', 'MC\\text{ at the long-run output}'), mc),
        M('(c) Excess capacity?', ['yes', 'no'], 0), M('(d) With a higher fixed cost, the market supports', ['fewer firms', 'more firms', 'the same number'], 0)],
      sol: T`**(a)** Profit maximization, $MR = MC$: $X - ${co(2 * s, 'q')} = ${poly([c, ''], [2 * d, 'q'])}$, so $X = ${poly([c, ''], [2 * (s + d), 'q'])}$. Zero economic profit, $P = ATC$: $X - ${co(s, 'q')} = ${atc(o)}$, so $X = ${poly([s + d, 'q'], [c, ''])} + \dfrac{${F}}{q}$.

**(b)** Set the two expressions for $X$ equal: $${co(s + d, 'q')} = \dfrac{${F}}{q}$, so $q^2 = ${n(F / (s + d))}$ and $q = ${n(q)}$. Then $X = ${n(XX)}$ and $P = ${n(XX)} - ${times(s)}(${n(q)}) = ${n(P)}$. Check: $ATC(${n(q)}) = ${n(d * q + c + F / q)} = P$, so profit is zero.

**(c)** $ATC'(q) = ${n(d)} - ${F}/q^2 = 0$ gives $q = ${qmT}$. The firm produces only $${n(q)}$, so it has **excess capacity**. At the long-run output $P = ATC = ${n(P)}$, which is above $MC = ${n(mc)}$.

**(d)** **Fewer firms.** A higher fixed cost raises ATC, so each firm needs a larger residual demand to break even.`,
    };
  };

  // ---------------------------------------------------------------- consumer choice
  const tf = (z) => `\\tfrac{${z[0]}}{${z[1]}}`;
  FX.cobb = (o) => {
    const [u, v] = o.a, a = u / v, w = v - u, { p1, p2, m } = o, x1 = a * m / p1, x2 = (1 - a) * m / p2, W8 = o.pts || [2, 3, 1];
    const g = (x, y) => (y ? g(y, x % y) : x), h = g(u, w), U1 = u / h, W = w / h;       // MRS = -(U1 x2)/(W x1)
    const k2 = p1 * W / (p2 * U1);                                                       // x2 = k2 x1
    return {
      title: 'Cobb–Douglas consumer choice',
      q: T`A consumer has utility $U(x_1, x_2) = x_1^{${u}/${v}}x_2^{${w}/${v}}$, with $p_1 = ${p1}$, $p_2 = ${p2}$, and $m = ${m}$.

**(a)** ${pt(W8[0])} Find $MU_1$ and $MU_2$ and simplify the MRS. Report the MRS as the signed slope of the indifference curve.

**(b)** ${pt(W8[1])} Write the tangency condition and the budget equation, and solve them for the optimal bundle. Substituting into a demand formula alone is not sufficient.

**(c)** ${pt(W8[2])} Write the ordinary demand for good 1 as a function of $p_1$, then write the inverse demand.`,
      parts: [X(L('a', 'MU_1'), `(${u}/${v})*x1^(-${w}/${v})*x2^(${w}/${v})`, { x1: V, x2: V }), X(L('a', 'MU_2'), `(${w}/${v})*x1^(${u}/${v})*x2^(-${u}/${v})`, { x1: V, x2: V }), X(L('a', 'MRS'), `-(${U1}*x2)/(${W}*x1)`, { x1: V, x2: V }),
        N(L('b', 'x_1^*'), x1), N(L('b', 'x_2^*'), x2), X(L('c', 'x_1(p_1)'), `${e(a * m)}/p1`, { p1: V }), X(L('c', 'p_1(x_1)'), `${e(a * m)}/x1`, { x1: V })],
      sol: T`**(a)** $MU_1 = ${tf([u, v])}x_1^{-${w}/${v}}x_2^{${w}/${v}}$ and $MU_2 = ${tf([w, v])}x_1^{${u}/${v}}x_2^{-${u}/${v}}$. The exponents cancel in the ratio:

$$MRS = -\dfrac{MU_1}{MU_2} = -\dfrac{${co(U1, 'x_2')}}{${co(W, 'x_1')}}$$

**(b)** Tangency: $\dfrac{${co(U1, 'x_2')}}{${co(W, 'x_1')}} = \dfrac{p_1}{p_2} = \dfrac{${p1}}{${p2}}$, so $x_2 = ${co(k2, 'x_1')}$. Budget: $${co(p1, 'x_1')} + ${co(p2, 'x_2')} = ${m}$. Substituting, $${co(p1 + p2 * k2, 'x_1')} = ${m}$, so $x_1^* = ${n(x1)}$ and $x_2^* = ${n(x2)}$. Check: $${p1}(${n(x1)}) + ${p2}(${n(x2)}) = ${m}$.

**(c)** The consumer spends the share $${tf([u, v])}$ of income on good 1, so $x_1(p_1) = \dfrac{${n(a * m)}}{p_1}$. Solving for price, $p_1 = \dfrac{${n(a * m)}}{x_1}$.`,
    };
  };

  FX.comp = ({ al, be, p1, p2, m }) => { const r = al / be, x1 = m / (p1 + p2 * r); return { r, x1, x2: r * x1, u: `\\min\\{${co(al, 'x_1')}, ${co(be, 'x_2')}\\}` }; };
  FX.compSub = (o) => {
    const K = o.comp, c = FX.comp(K), S = o.sub, one = S.a / S.p1 > S.b / S.p2, x = one ? [S.m / S.p1, 0] : [0, S.m / S.p2], ps = S.a * S.p2 / S.b;
    return {
      title: 'Perfect complements and perfect substitutes',
      q: T`Answer both parts. They involve different consumers.

**(a)** ${pt(3)} A consumer has utility $U(x_1, x_2) = ${c.u}$, with $p_1 = ${K.p1}$, $p_2 = ${K.p2}$, and $m = ${K.m}$. Find the optimal bundle. State the two conditions you use and show the algebra.

**(b)** ${pt(2)} A different consumer has utility $U(x_1, x_2) = ${co(S.a, 'x_1')} + ${co(S.b, 'x_2')}$, with $p_1 = ${S.p1}$, $p_2 = ${S.p2}$, and $m = ${S.m}$. Find the optimal bundle and show the comparison that justifies it.

**(c)** ${pt(1)} For the consumer in (b), holding $p_2$ and $m$ fixed, at what price of good 1 could buying positive amounts of both goods be optimal?`,
      parts: [N(L('a', 'x_1^*'), c.x1), N(L('a', 'x_2^*'), c.x2), N(L('b', 'MU_1/p_1'), S.a / S.p1), N(L('b', 'MU_2/p_2'), S.b / S.p2), N(L('b', 'x_1^*'), x[0]), N(L('b', 'x_2^*'), x[1]), N(L('c', 'p_1'), ps)],
      sol: T`**(a)** Fixed proportions, with nothing wasted: $${co(K.al, 'x_1')} = ${co(K.be, 'x_2')}$, so $x_2 = ${co(c.r, 'x_1')}$. Budget: $${co(K.p1, 'x_1')} + ${co(K.p2, 'x_2')} = ${K.m}$. Substituting, $${co(K.p1 + K.p2 * c.r, 'x_1')} = ${K.m}$, so $x_1^* = ${n(c.x1)}$ and $x_2^* = ${n(c.x2)}$. Tangency does not apply at a kink.

**(b)** Marginal utilities are constant, so compare utility per dollar: $\dfrac{MU_1}{p_1} = \dfrac{${S.a}}{${S.p1}} ${approx(S.a / S.p1)}$ and $\dfrac{MU_2}{p_2} = \dfrac{${S.b}}{${S.p2}} ${approx(S.b / S.p2)}$. Good ${one ? 1 : 2} gives more per dollar, so spend everything on it: $(x_1^*, x_2^*) = (${n(x[0])}, ${n(x[1])})$.

**(c)** Both goods can be optimal only when utility per dollar is equal: $\dfrac{${S.a}}{p_1} = \dfrac{${S.b}}{${S.p2}}$, so $p_1 = ${n(ps)}$. Then every bundle on the budget line is optimal.`,
    };
  };

  FX.budgetFig = (h, v, h2, v2) => EC.graph({ w: 320, h: 240, x: [0, h * 1.2], y: [0, v * 1.2], xl: 'x_1', yl: 'x_2', xt: h2 ? [[h2, d2(h2)], h] : [h], yt: v2 ? [[v2, d2(v2)], v] : [v],
    items: [{ seg: [[0, v], [h, 0]], cls: 'curve' }, ...(h2 ? [{ seg: [[0, v2], [h2, 0]], cls: 'curve c2 dash' }] : [])] });
  FX.budget = (o) => {
    const { m, p1, p2, t } = o, h = m / p1, v = m / p2, f = 1 + t / 100, a = p1 * f, b = p2 * f, w = o.pts || [3, 2, 1];
    return {
      title: 'Budget line and a sales tax', figs: fig(FX.budgetFig(h, v, m / a, m / b), 'Solid: original budget line. Dashed: after the tax.'),
      q: T`A consumer has \$${m} to spend on two goods with prices $p_1 = \$${p1}$ and $p_2 = \$${p2}$.

**(a)** ${pt(w[0])} Write the budget constraint and find the horizontal intercept, vertical intercept, and slope of the budget line. Sketch it.

**(b)** ${pt(w[1])} A ${t}% sales tax is added to the original price of each good. Income stays at \$${m}. Find the after-tax prices and write the new budget constraint.

**(c)** ${pt(w[2])} Does the budget line rotate or shift in parallel, inward or outward? Explain in one sentence.`,
      parts: [N(L('a', 'x_1\\text{ intercept}'), h), N(L('a', 'x_2\\text{ intercept}'), v), N(L('a', '\\text{slope}'), -p1 / p2), N(L('b', 'p_1\\text{ after tax}'), a), N(L('b', 'p_2\\text{ after tax}'), b),
        M('(c) The budget line', ['shifts inward in parallel', 'shifts outward in parallel', 'rotates inward', 'rotates outward'], 0)],
      sol: T`**(a)** Budget set: $${p1}x_1 + ${p2}x_2 \le ${m}$. Intercepts: $${m}/${p1} = ${n(h)}$ units of good 1 and $${m}/${p2} = ${n(v)}$ units of good 2. Slope: $-p_1/p_2 = ${n(-p1 / p2)}$.

**(b)** $p_1' = ${p1}(${n(f)}) = ${n(a)}$ and $p_2' = ${p2}(${n(f)}) = ${n(b)}$. New constraint: $${n(a)}x_1 + ${n(b)}x_2 \le ${m}$, with intercepts $${n(m / a)}$ and $${n(m / b)}$.

[[fig:g]]

**(c)** **Parallel inward shift.** Both prices rise by the same percentage, so the slope is unchanged, but purchasing power falls.`,
    };
  };

  FX.slutsky = (o) => {
    const [u, v] = o.a, a = u / v, { m, p2, p, pn } = o, A = [a * m / p, (1 - a) * m / p2], B = [a * m / pn, A[1]], mm = pn * A[0] + p2 * A[1], K = [a * mm / pn, (1 - a) * mm / p2];
    const se = K[0] - A[0], ie = B[0] - K[0], dn = pn < p, W = o.pts || [2, 2, 2];
    return {
      title: 'Slutsky decomposition',
      q: T`A consumer has utility $U(x_1, x_2) = x_1^{${u}/${v}}x_2^{${v - u}/${v}}$ and income $m = \$${m}$. The price of good 2 is $p_2 = \$${p2}$. The price of good 1 ${dn ? 'falls' : 'rises'} from \$${p} to \$${pn}. The initial optimal bundle is $A = (${n(A[0])}, ${n(A[1])})$ and the new optimal bundle is $B = (${n(B[0])}, ${n(B[1])})$.${o.figs ? '\n\n[[fig:p]]' : ''}

**(a)** ${pt(W[0])} At the new prices, find the compensated (Slutsky) income $m'$ that makes bundle $A$ just affordable.

**(b)** ${pt(W[1])} Using $m'$ and the new prices, find the compensated optimal bundle $C$.

**(c)** ${pt(W[2])} For good 1, calculate the substitution effect, income effect, and total price effect.${o.pts ? '' : ' Interpret the sign of each.'}`,
      figs: o.figs,
      parts: [N(L('a', "m'"), mm), N(L('b', 'x_1^C'), K[0]), N(L('b', 'x_2^C'), K[1]), N(L('c', '\\text{substitution effect}'), se), N(L('c', '\\text{income effect}'), ie), N(L('c', '\\text{total effect}'), se + ie)],
      sol: T`**(a)** Price the old bundle at the new prices: $m' = ${pn}(${n(A[0])}) + ${p2}(${n(A[1])}) = ${n(mm)}$.

**(b)** The consumer spends the share $${tf([u, v])}$ of income on good 1: $x_1^C = \dfrac{${tf([u, v])}(${n(mm)})}{${pn}} = ${n(K[0])}$ and $x_2^C = \dfrac{${tf([v - u, v])}(${n(mm)})}{${p2}} = ${n(K[1])}$.

**(c)** Each effect is a difference in the quantity of good 1.

- Substitution effect, $A$ to $C$: $${n(K[0])} - ${n(A[0])} = ${n(se)}$.
- Income effect, $C$ to $B$: $${n(B[0])} - ${n(K[0])} = ${n(ie)}$.
- Total effect, $A$ to $B$: $${n(B[0])} - ${n(A[0])} = ${n(se + ie)}$.

The substitution effect moves opposite to the price change. The income effect has the same sign here, because good 1 is normal: a price ${dn ? 'cut raises' : 'increase lowers'} purchasing power. The income effect is $B - C$, not $A - B$.`,
    };
  };

  // ---------------------------------------------------------------- demand and welfare
  FX.market = (o) => {                                                                   // q_i = i0 - i1 P
    const { A, B, P } = o, cA = A[0] / A[1], cB = B[0] / B[1], hi = cA > cB ? ['A', A, cA] : ['B', B, cB], lo = cA > cB ? ['B', B, cB] : ['A', A, cA];
    const H = hi[1], S = [A[0] + B[0], A[1] + B[1]], kQ = H[0] - H[1] * lo[2], both = P < lo[2], g = both ? S : H, Q = g[0] - g[1] * P, el = -g[1] * P / Q, ab = Math.abs(el), w = o.pts || [1, 2, 1, 2];
    const svg = EC.graph({ w: 330, h: 240, x: [0, S[0] * 1.12], y: [0, hi[2] * 1.18], xl: 'Q', yl: 'P', xt: [kQ, S[0]], yt: [lo[2], hi[2]], items: [{ pts: [[0, hi[2]], [kQ, lo[2]], [S[0], 0]], cls: 'curve' }, { pt: [kQ, lo[2]], lab: '\\text{kink}', at: 'tr', guide: true }] });
    return {
      title: 'Market demand and elasticity', figs: fig(svg, 'Market demand. The kink is where the second group starts buying.'),
      q: T`A market has two groups of consumers with ordinary demands

$$q_A(P) = ${A[0]} - ${co(A[1], 'P')}, \qquad q_B(P) = ${B[0]} - ${co(B[1], 'P')}.$$

**(a)** ${pt(w[0])} Find the price below which each group buys a positive quantity.

**(b)** ${pt(w[1])} Derive market demand $Q(P)$ as a piecewise function over all relevant price ranges.

**(c)** ${pt(w[2])} Graph market demand. Give the vertical intercept, horizontal intercept, and kink.

**(d)** ${pt(w[3])} At $P = ${P}$, calculate the own-price elasticity of market demand and classify it as elastic, inelastic, or unit elastic.`,
      parts: [N(L('a', '\\text{group A buys below}'), cA), N(L('a', '\\text{group B buys below}'), cB), X(L('b', '\\text{Q(P) when one group buys}'), `${H[0]} - ${H[1]}*P`, { P: V }), X(L('b', '\\text{Q(P) when both groups buy}'), `${S[0]} - ${S[1]}*P`, { P: V }),
        N(L('c', '\\text{vertical intercept}'), hi[2]), N(L('c', '\\text{horizontal intercept}'), S[0]), N(L('c', '\\text{kink }Q'), kQ), N(L('c', '\\text{kink }P'), lo[2]), N(L('d', '\\varepsilon'), el), M('(d) Demand is', ['elastic', 'inelastic', 'unit elastic'], near(ab, 1) ? 2 : ab > 1 ? 0 : 1)],
      sol: T`**(a)** Set each demand to zero: group A buys when $P < ${n(cA)}$ and group B buys when $P < ${n(cB)}$.

**(b)** Add quantities, counting only the groups that are buying:

$$Q(P) = \begin{cases} 0, & P \ge ${n(hi[2])} \\ ${H[0]} - ${co(H[1], 'P')}, & ${n(lo[2])} \le P < ${n(hi[2])} \\ ${S[0]} - ${co(S[1], 'P')}, & 0 \le P < ${n(lo[2])} \end{cases}$$

**(c)** Vertical intercept $P = ${n(hi[2])}$, horizontal intercept $Q = ${S[0]}$, kink at $(Q, P) = (${n(kQ)}, ${n(lo[2])})$.

[[fig:g]]

**(d)** At $P = ${P}$ ${both ? 'both groups buy' : `only group ${hi[0]} buys`}, so $Q = ${n(Q)}$ and $dQ/dP = -${n(g[1])}$:

$$\varepsilon = -${n(g[1])} \cdot \dfrac{${P}}{${n(Q)}} ${approx(el)}$$

${near(ab, 1) ? 'The absolute value is 1: **unit elastic**.' : ab > 1 ? 'The absolute value is above 1: **elastic**.' : 'The absolute value is below 1: **inelastic**.'}`,
    };
  };

  FX.surplus = (o) => {
    const { a, b, p, pn } = o, Q = [(a - p) / b, (a - pn) / b], S = [0.5 * Q[0] * (a - p), 0.5 * Q[1] * (a - pn)], up = pn > p, w = o.pts || [2, 2, 2];
    return {
      title: 'Consumer surplus and a price change',
      q: T`A consumer has inverse demand $P(Q) = ${a} - ${co(b, 'Q')}$. The market price is \$${p} per unit.

**(a)** ${pt(w[0])} Calculate the initial quantity demanded and consumer surplus.

**(b)** ${pt(w[1])} The price ${up ? 'rises' : 'falls'} to \$${pn}. Calculate the new quantity demanded and consumer surplus.

**(c)** ${pt(w[2])} Calculate the change in consumer surplus. Has the consumer gained or lost?`,
      parts: [N(L('a', 'Q'), Q[0]), N(L('a', 'CS'), S[0]), N(L('b', 'Q'), Q[1]), N(L('b', 'CS'), S[1]), N(L('c', '\\Delta CS'), S[1] - S[0]), M('(c) The consumer has', ['gained', 'lost'], up ? 1 : 0)],
      sol: T`**(a)** $${p} = ${a} - ${co(b, 'Q')}$ gives $Q = ${n(Q[0])}$. Consumer surplus is the triangle below demand and above the price: $CS = \tfrac12(${n(Q[0])})(${a} - ${p}) = ${n(S[0])}$.

**(b)** $${pn} = ${a} - ${co(b, 'Q')}$ gives $Q = ${n(Q[1])}$ and $CS = \tfrac12(${n(Q[1])})(${a} - ${pn}) = ${n(S[1])}$.

**(c)** $\Delta CS = ${n(S[1])} - ${n(S[0])} = ${n(S[1] - S[0])}$. The consumer has ${up ? '**lost**: they pay more on every unit they still buy, and they buy fewer units' : '**gained**: they pay less on every unit, and they buy more units'}.`,
    };
  };

  // ---------------------------------------------------------------- production and cost
  FX.costMin = (o) => {
    const { w1, w2, y } = o, r = w1 / w2, x1 = y / Math.sqrt(r), x2 = y * Math.sqrt(r), w = o.pts || [2, 3, 1];
    return {
      title: 'Cost minimization',
      q: T`A firm produces output with $y = x_1^{1/2}x_2^{1/2}$. Input prices are $w_1 = \$${w1}$ and $w_2 = \$${w2}$. The firm must produce $y = ${y}$ units at the lowest possible cost.

**(a)** ${pt(w[0])} ${o.pts ? T`The marginal products are $MP_1 = \tfrac12x_1^{-1/2}x_2^{1/2}$ and $MP_2 = \tfrac12x_1^{1/2}x_2^{-1/2}$. Simplify $MP_1/MP_2$.` : 'Find $MP_1$ and $MP_2$ and simplify $MP_1/MP_2$. What are the returns to scale, and what does that imply for long-run average cost?'}

**(b)** ${pt(w[1])} Using the tangency condition and the production requirement, find the cost-minimizing input bundle $(x_1^*, x_2^*)$.

**(c)** ${pt(w[2])} Calculate the minimum total cost.`,
      parts: [X(L('a', 'MP_1/MP_2'), 'x2/x1', { x1: V, x2: V }), ...(o.pts ? [] : [M('(a) Returns to scale and long-run average cost', ['constant returns; constant LRAC', 'increasing returns; falling LRAC', 'decreasing returns; rising LRAC'], 0)]), N(L('b', 'x_1^*'), x1), N(L('b', 'x_2^*'), x2), N(L('c', 'C'), w1 * x1 + w2 * x2)],
      sol: T`**(a)** ${o.pts ? '' : T`$MP_1 = \tfrac12x_1^{-1/2}x_2^{1/2}$ and $MP_2 = \tfrac12x_1^{1/2}x_2^{-1/2}$, so `}$MP_1/MP_2 = x_2/x_1$.${o.pts ? '' : T` The exponents sum to 1: **constant returns to scale**, so long-run average cost is constant.`}

**(b)** Tangency: $\dfrac{x_2}{x_1} = \dfrac{w_1}{w_2} = \dfrac{${w1}}{${w2}}$, so $x_2 = ${co(r, 'x_1')}$. Production: $x_1^{1/2}\left(${co(r, 'x_1')}\right)^{1/2} = ${co(Math.sqrt(r), 'x_1')} = ${y}$. So $x_1^* = ${n(x1)}$ and $x_2^* = ${n(x2)}$.

**(c)** $C = ${w1}(${n(x1)}) + ${w2}(${n(x2)}) = ${n(w1 * x1 + w2 * x2)}$.`,
    };
  };
  const cub = (o) => poly([o.F, ''], [o.c, 'q'], [-o.g, 'q^2'], [1, 'q^3']);             // F + c q - g q^2 + q^3
  FX.costFn = (o) => {
    const l = o.lr, q = l.g / 2, mn = l.c - l.g * l.g / 4, short = o.pts, av = poly([o.c, ''], [-o.g, 'q'], [1, 'q^2']);
    if (short) return {
      title: 'Cost functions and cost curves',
      q: T`A firm has short-run total cost, where $q$ is output:

$$TC(q) = ${cub(o)}.$$

**(a)** ${pt(short[0])} Determine fixed cost $F$, and write total variable cost $VC(q)$ and marginal cost $MC(q)$.

For the next part, suppose instead that the firm's long-run total cost is

$$TC_{LR}(q) = ${cub({ F: 0, c: l.c, g: l.g })}.$$

**(b)** ${pt(short[1])} Find the positive output that minimizes long-run average total cost. Show your calculations.`,
      parts: [N(L('a', 'F'), o.F), X(L('a', 'VC(q)'), `${o.c}*q - ${o.g}*q^2 + q^3`, { q: V }), X(L('a', 'MC(q)'), `${o.c} - ${2 * o.g}*q + 3*q^2`, { q: V }), N(L('b', 'q'), q)],
      sol: T`**(a)** $F = ${o.F}$, the part that does not vary with output. $VC = ${cub({ ...o, F: 0 })}$ and $MC = TC'(q) = ${poly([o.c, ''], [-2 * o.g, 'q'], [3, 'q^2'])}$.

**(b)** $LRAC = ${poly([l.c, ''], [-l.g, 'q'], [1, 'q^2'])}$. Set the derivative to zero: $-${l.g} + 2q = 0$, so $q = ${n(q)}$. The second derivative is positive, so this is a minimum. (Minimum $LRAC = ${n(mn)}$.)`,
    };
    return {
      title: 'Cost functions and curves',
      q: T`A firm's short-run total cost is

$$TC(q) = ${cub(o)}.$$

**(a)** ${pt(2)} Identify fixed cost $F$, and write $VC(q)$, $MC(q)$, $AVC(q)$, and $ATC(q)$.

**(b)** ${pt(1)} At an output where $MC > ATC$, what happens to ATC as output rises slightly? Explain the rule.

**(c)** ${pt(2)} Suppose instead the firm's long-run total cost is $TC_{LR}(q) = ${cub({ F: 0, c: l.c, g: l.g })}$. Find the positive output that minimizes long-run average cost, and the minimum LRAC.

**(d)** ${pt(1)} At a given output, how does minimum long-run cost compare with cost using a fixed short-run plant? Why?`,
      parts: [N(L('a', 'F'), o.F), X(L('a', 'VC(q)'), `${o.c}*q - ${o.g}*q^2 + q^3`, { q: V }), X(L('a', 'MC(q)'), `${o.c} - ${2 * o.g}*q + 3*q^2`, { q: V }), X(L('a', 'AVC(q)'), `${o.c} - ${o.g}*q + q^2`, { q: V }), X(L('a', 'ATC(q)'), `${o.c} - ${o.g}*q + q^2 + ${o.F}/q`, { q: V }),
        M('(b) ATC', ['rises', 'falls', 'stays the same'], 0), N(L('c', 'q'), q), N(L('c', '\\min LRAC'), mn), M('(d) Minimum long-run cost is', ['never higher than short-run cost', 'always higher than short-run cost', 'always equal to short-run cost'], 0)],
      sol: T`**(a)** $F = ${o.F}$, the part that does not vary with output. $VC = ${cub({ ...o, F: 0 })}$. $MC = ${poly([o.c, ''], [-2 * o.g, 'q'], [3, 'q^2'])}$. $AVC = ${av}$. $ATC = ${av} + \dfrac{${o.F}}{q}$.

**(b)** ATC **rises**. A unit that costs more than the current average pulls the average up.

**(c)** $LRAC = ${poly([l.c, ''], [-l.g, 'q'], [1, 'q^2'])}$. Set the derivative to zero: $-${l.g} + 2q = 0$, so $q = ${n(q)}$ and minimum $LRAC = ${n(mn)}$.

**(d)** **Never higher**, and usually lower. In the long run the firm can pick the best plant for that output; in the short run it is stuck with one plant. They are equal only where that plant is already the best one.`,
    };
  };
  FX.shutdown = (o) => {
    const q = o.g / 2, sp = o.c - o.g * o.g / 4, op = o.P >= sp, b = o.biz, ac = b && b[0] - b[1], ec = b && ac - b[2], w = o.pts || [2, 3];
    const Pq = (2 * o.g + Math.sqrt(4 * o.g * o.g - 12 * (o.c - o.P))) / 6;
    return {
      title: 'Short-run operation',
      q: T`A perfectly competitive firm faces a market price of \$${o.P} per unit and has short-run total cost

$$TC(q) = ${cub(o)}.$$

**(a)** ${pt(w[0])} Write $MC(q)$ and $AVC(q)$.

**(b)** ${pt(w[1])} Find the shutdown price. At the market price, should the firm shut down in the short run? Explain using the relationship between the market price and the shutdown price.${b ? T`

**(c)** ${pt(1)} Separately: a business has annual revenue of $${usd(b[0])}$ and explicit costs of $${usd(b[1])}$, and the owner gives up a $${usd(b[2])}$ salary elsewhere. There are no other implicit costs. Find accounting profit and economic profit.` : ''}`,
      parts: [X(L('a', 'MC(q)'), `${o.c} - ${2 * o.g}*q + 3*q^2`, { q: V }), X(L('a', 'AVC(q)'), `${o.c} - ${o.g}*q + q^2`, { q: V }), N(L('b', 'q\\text{ at minimum AVC}'), q), N(L('b', '\\text{shutdown price}'), sp), M('(b) In the short run the firm should', ['operate', 'shut down'], op ? 0 : 1),
        ...(b ? [N(L('c', '\\text{accounting profit}'), ac), N(L('c', '\\text{economic profit}'), ec)] : [])],
      sol: T`**(a)** $MC = ${poly([o.c, ''], [-2 * o.g, 'q'], [3, 'q^2'])}$. Drop the fixed cost ${o.F} and divide by $q$: $AVC = ${poly([o.c, ''], [-o.g, 'q'], [1, 'q^2'])}$.

**(b)** The shutdown price is minimum AVC. Setting $MC = AVC$, or $dAVC/dq = -${o.g} + 2q = 0$, gives $q = ${n(q)}$. Then $AVC(${n(q)}) = ${n(sp)}$, so the shutdown price is $\$${d2(sp)}$. The market price $\$${o.P}$ is ${op ? `above that, so the firm should **operate**, at the output where $P = MC$ on the rising part of MC ($q ${approx(Pq)}$). Revenue covers all variable cost and pays part of the fixed cost, so the firm does better than closing and losing its whole fixed cost.` : 'below that, so the firm should **shut down**. No output lets revenue cover variable cost, so producing would lose more than the fixed cost.'}${b ? T`

**(c)** Accounting profit $= ${usd(b[0])} - ${usd(b[1])} = ${usd(ac)}$. Economic profit also subtracts the implicit cost: $${usd(ac)} - ${usd(b[2])} = ${usd(ec)}$.` : ''}`,
    };
  };

  // ---------------------------------------------------------------- industry, policy, monopoly
  FX.longRun = (o) => {                                                                  // LRTC = d q^2 + c q + F; Qd = A - B P
    const { d, c, F, A, B } = o, q = Math.sqrt(F / d), P = c + 2 * d * q, Q = A - B * P, w = o.pts || [3, 1, 2];
    return {
      title: 'Long-run competitive equilibrium',
      q: T`A perfectly competitive industry has identical firms, free entry and exit, and constant input prices. Each operating firm has long-run total cost

$$TC_{LR}(q) = ${poly([d, 'q^2'], [c, 'q'], [F, ''])},$$

and market demand is $Q_d(P) = ${A} - ${co(B, 'P')}$.

**(a)** ${pt(w[0])} Find the output per firm that minimizes long-run average cost and the long-run equilibrium price.

**(b)** ${pt(w[1])} Find total market quantity in long-run equilibrium.

**(c)** ${pt(w[2])} Find the number of firms${o.pts ? ' in long-run equilibrium.' : '. What does the long-run supply curve look like in this industry, and why?'}`,
      parts: [N(L('a', 'q^*'), q), N(L('a', 'P^*'), P), N(L('b', 'Q^*'), Q), N(L('c', 'n'), Q / q), ...(o.pts ? [] : [M('(c) Long-run market supply is', ['horizontal at minimum LRAC', 'upward sloping', 'vertical'], 0)])],
      sol: T`**(a)** $LRAC = ${poly([d, 'q'], [c, ''])} + \dfrac{${F}}{q}$ and $LRMC = ${poly([2 * d, 'q'], [c, ''])}$. LRAC is lowest where they are equal: $${co(d, 'q')} = \dfrac{${F}}{q}$, so $q^2 = ${n(F / d)}$ and $q^* = ${n(q)}$. Free entry drives price to minimum LRAC: $P^* = ${n(P)}$.

**(b)** $Q^* = ${A} - ${times(B)}(${n(P)}) = ${n(Q)}$.

**(c)** $n = Q^*/q^* = ${n(Q)}/${n(q)} = ${n(Q / q)}$ firms.${o.pts ? '' : ` Long-run supply is **horizontal** at $P = ${n(P)}$: firms are identical, entry is free, and input prices are constant, so extra demand is met by new firms at the same price.`}`,
    };
  };

  FX.taxFig = (s, bare) => { const yM = s.a * 1.08, xM = Math.min(s.Qc * 1.75, s.a / s.b * 1.06), xD = Math.min(s.Qc * 1.65, s.a / s.b), xK = Math.min(xM * 0.94, yM * 0.94 / s.k); return EC.graph({ w: 360, h: 280, x: [0, xM], y: [0, yM], xl: 'Q', yl: '\\$', xt: bare ? [s.Qc] : [[s.Q, 'Q_t'], [s.Qc, 'Q_c']], yt: bare ? [s.a] : [[s.Pc, 'P_c'], [s.Pp, 'P_p'], s.a],
    items: [...(bare ? [] : [{ poly: [[0, s.a], [s.Q, s.Pc], [0, s.Pc]], cls: 'cs' }, { poly: [[0, s.Pc], [s.Q, s.Pc], [s.Q, s.Pp], [0, s.Pp]], cls: 'ex' }, { poly: [[0, s.Pp], [s.Q, s.Pp], [s.Q, s.k * s.Q], [0, 0]], cls: 'gain' }, { poly: [[s.Q, s.Pc], [s.Qc, s.k * s.Qc], [s.Q, s.k * s.Q]], cls: 'loss' }]),
      { seg: [[0, s.a], [xD, s.a - s.b * xD]], cls: 'curve', lab: 'D', dx: 2, dy: -8 }, { seg: [[0, 0], [xK, s.k * xK]], cls: 'curve c5', lab: 'MC', dx: 6, dy: 4, anchor: 'l' },
      ...(bare ? [] : [{ seg: [[0, s.Pc], [s.Q, s.Pc]], cls: 'guide' }, { seg: [[0, s.Pp], [s.Q, s.Pp]], cls: 'guide' }, { seg: [[s.Q, 0], [s.Q, s.Pc]], cls: 'guide' },
        { text: [s.Q * 0.28, s.Pc + (s.a - s.Pc) * 0.3], t: 'CS' }, { text: [s.Q * 0.45, (s.Pc + s.Pp) / 2], t: 'G' }, { text: [s.Q * 0.3, s.Pp * 0.6], t: 'PS' }, { text: [s.Q + (s.Qc - s.Q) * 0.36, (s.Pc + s.k * s.Q) / 2], t: '\\text{DWL}' }])] }); };
  FX.taxNums = ({ a, b = 1, k, v }) => {
    const K = 1 - v / 100, Q = K * a / (2 * b * K + k), Qc = a / (b + k), Pc = a - b * Q, Pp = K * Pc, Qm = a / (2 * b + k), Pm = a - b * Qm;
    return { a, b, k, v, K, Q, Qc, Pc, Pp, G: (Pc - Pp) * Q, D: 0.5 * (Qc - Q) * (Pc - k * Q), CS: 0.5 * Q * (a - Pc), PS: Pp * Q - 0.5 * k * Q * Q, Qm, Pm, Lr: (Pm - k * Qm) / Pm };
  };
  FX.monoTax = (o) => {
    const s = FX.taxNums(o), { a, b, K, k } = s, mini = o.pts, w = mini || [1, 2, 2, 1];
    const figs = { g: { svg: FX.taxFig(s), cap: 'Deadweight loss runs from the after-tax quantity to the efficient quantity.' } };
    if (mini) figs.p = { svg: FX.taxFig(s, true), cap: '' };
    const tail = mini ? T`**(c)** ${pt(w[2])} Calculate total deadweight loss after the tax, relative to the efficient benchmark $Q_c = ${n(s.Qc)}$.

**(d)** ${pt(w[3])} On the graph, mark the after-tax quantity and the prices consumers pay and producers receive. Shade and label consumer surplus (CS), producer surplus (PS), government tax revenue (G), and total deadweight loss (DWL).

[[fig:p]]` : T`**(c)** ${pt(w[2])} Calculate tax revenue and total deadweight loss relative to the efficient benchmark $Q_c = ${n(s.Qc)}$. On a graph, label CS, PS, government revenue (G), and DWL.

**(d)** ${pt(w[3])} Before the tax, the monopolist produces $Q = ${n(s.Qm)}$ at $P = ${n(s.Pm)}$. Find the Lerner index and the implied own-price elasticity of demand at that point.`;
    return {
      title: 'Monopoly and an ad valorem tax', figs,
      q: T`A single-price monopolist faces inverse demand $P(Q) = ${a} - ${co(b, 'Q')}$ and marginal cost $MC(Q) = ${co(k, 'Q')}$. The government imposes an ad valorem tax equal to ${o.v}% of the final price consumers pay.

**(a)** ${pt(w[0])} Find the net (after-tax) inverse demand the monopolist faces and its net marginal revenue.

**(b)** ${pt(w[1])} Find the after-tax quantity, the price consumers pay, and the price the monopolist receives.

${tail}`,
      parts: [X(L('a', 'P_p(Q)'), `${K}*(${a} - ${b}*Q)`, { Q: V }), X(L('a', '\\text{net }MR(Q)'), `${K}*(${a} - ${2 * b}*Q)`, { Q: V }), N(L('b', 'Q_t'), s.Q), N(L('b', 'P_c'), s.Pc), N(L('b', 'P_p'), s.Pp),
        ...(mini ? [N(L('c', 'DWL'), s.D), N(L('d', '\\text{area }CS'), s.CS), N(L('d', '\\text{area }PS'), s.PS), N(L('d', '\\text{area }G'), s.G)] : [N(L('c', 'G'), s.G), N(L('c', 'DWL'), s.D), N(L('d', 'L'), s.Lr), N(L('d', '\\varepsilon_p'), -1 / s.Lr)])],
      sol: T`**(a)** The firm keeps $${n(K)}$ of each dollar consumers pay: $P_p = ${n(K)}(${a} - ${co(b, 'Q')}) = ${n(K * a)} - ${co(K * b, 'Q')}$. Net marginal revenue has twice the slope: $${n(K * a)} - ${co(2 * K * b, 'Q')}$.

**(b)** Set net $MR = MC$: $${n(K * a)} - ${co(2 * K * b, 'Q')} = ${co(k, 'Q')}$, so $Q_t = ${n(s.Q)}$. Consumers pay $P_c = ${a} - ${times(b)}(${n(s.Q)}) = ${n(s.Pc)}$. The monopolist receives $P_p = ${n(K)}(${n(s.Pc)}) = ${n(s.Pp)}$.

**(c)** ${mini ? '' : `$G = (${n(s.Pc)} - ${n(s.Pp)})(${n(s.Q)}) = ${n(s.G)}$. `}Deadweight loss is the triangle between demand and MC from $Q_t$ to $Q_c$:

$$DWL = \tfrac12(${n(s.Qc)} - ${n(s.Q)})(${n(s.Pc)} - ${n(k * s.Q)}) = ${n(s.D)}$$

${mini ? '**(d)** The four areas are below.' : 'The areas on the graph are below.'}

[[fig:g]]

$CS = \tfrac12(${n(s.Q)})(${a} - ${n(s.Pc)}) = ${n(s.CS)}$. $G = (${n(s.Pc)} - ${n(s.Pp)})(${n(s.Q)}) = ${n(s.G)}$. $PS = ${n(s.Pp)}(${n(s.Q)}) - \tfrac12(${n(s.Q)})(${n(k * s.Q)}) = ${n(s.PS)}$.${mini ? '' : T`

**(d)** At $Q = ${n(s.Qm)}$, $MC = ${n(k * s.Qm)}$, so $L = \dfrac{${n(s.Pm)} - ${n(k * s.Qm)}}{${n(s.Pm)}} = ${n(s.Lr)}$. Since $L = -1/\varepsilon_p$, $\varepsilon_p = ${n(-1 / s.Lr)}$. A monopolist with positive marginal cost always operates where demand is elastic.`}`,
    };
  };

  FX.natMono = (o) => {                                                                  // P = a - Q, C = F + cQ
    const { a, F, c } = o, S = a - c, dsc = Math.sqrt(S * S - 4 * F), Q = (S + dsc) / 2, q = (S - dsc) / 2, P = a - Q, D = 0.5 * (S - Q) * (P - c), mini = o.pts, w = mini || [2, 1, 2, 1];
    return {
      title: 'Natural-monopoly regulation',
      q: T`${o.story || 'A natural monopoly provides a utility service.'} Its market inverse demand and total cost are

$$P(Q) = ${a} - Q, \qquad C(Q) = ${F} + ${co(c, 'Q')}.$$

**(a)** ${pt(w[0])} Regulators set a price ceiling equal to marginal cost ($P = MC$). Find the regulated price, the quantity consumers demand, and the firm's economic profit.

**(b)** ${pt(w[1])} If this price ceiling stays in place, what would the firm do in the long run? Explain.

${mini ? T`**(c)** ${pt(w[2])} How should regulators choose a price ceiling that minimizes deadweight loss while allowing the natural monopolist to remain in the market? State the relationship between price and cost that should hold, and briefly explain. No calculation needed.` : T`**(c)** ${pt(w[2])} Regulators instead want the price ceiling that minimizes deadweight loss while letting the firm stay in the market. State the price–cost relationship, and find that price and quantity.

**(d)** ${pt(w[3])} Compare deadweight loss under the two pricing rules.`}`,
      parts: [N(L('a', 'P'), c), N(L('a', 'Q'), S), N(L('a', '\\pi'), -F), M('(b) In the long run the firm would', ['exit', 'stay and break even', 'stay and earn a profit'], 0), M('(c) The relationship to use', ['$P = AC$', '$P = MC$', '$MR = MC$'], 0), ...(mini ? [] : [N(L('c', 'Q'), Q), N(L('c', 'P'), P), N(L('d', '\\text{DWL at }P = MC'), 0), N(L('d', '\\text{DWL at }P = AC'), D)])],
      sol: T`**(a)** $MC = ${c}$, so the price is $${c}$. From demand, $${a} - Q = ${c}$ gives $Q = ${S}$. Profit $= ${c}(${S}) - [${F} + ${c}(${S})] = -${F}$, a loss equal to the fixed cost.

**(b)** **Exit.** Price is below average cost, so the losses persist unless the firm is subsidized. ("Shut down" is the short-run term.)

**(c)** Average-cost pricing, $P = AC$, gives exactly zero economic profit: the firm covers all its costs and stays. ${mini ? T`Any lower ceiling would drive it out; any higher one would cut output further below the efficient level and raise deadweight loss. (Here $${a} - Q = ${c} + ${F}/Q$ gives $Q = ${n(Q)}$ and $P = ${n(P)}$.)` : T`So $${a} - Q = ${c} + \dfrac{${F}}{Q}$, or $Q^2 - ${S}Q + ${F} = 0$. The roots are $${n(q)}$ and $${n(Q)}$. Take the larger one, which has the lower price and smaller deadweight loss: $Q = ${n(Q)}$ and $P = ${n(P)}$.

**(d)** $P = MC$ gives the efficient quantity, so DWL is 0, but the firm would leave without a subsidy. $P = AC$ gives $DWL = \tfrac12(${S} - ${n(Q)})(${n(P)} - ${c}) = ${n(D)}$, and the firm can stay.`}`,
    };
  };

  FX.support = (o) => {                                                                  // Qd = A - B P, Qs = S P
    const { A, B, S, f } = o, P = A / (B + S), Q = S * P, d = A - B * f, s = S * f, G = s - d, w = o.pts, [y, z] = w ? ['a', 'b'] : ['b', 'c'];
    return {
      title: 'Price support',
      q: T`A perfectly competitive agricultural market has

$$Q_d(P) = ${A} - ${co(B, 'P')}, \qquad Q_s(P) = ${co(S, 'P')}.$$

The government sets a ${w ? 'binding ' : ''}price floor of \$${f} and buys all excess supply.

${w ? '' : T`**(a)** ${pt(1)} Find the free-market equilibrium price and quantity, and verify that the floor binds.

`}**(${y})** ${pt(w ? w[0] : 3)} At the floor, how many units do consumers buy, how many do producers sell in total, and how many does the government buy?

**(${z})** ${pt(w ? w[1] : 1)} Calculate government expenditure on the purchases.${w ? '' : T`

**(d)** ${pt(1)} Separately: a per-unit tax is legally imposed on producers in a market where demand is ${o.elastic ? 'more' : 'less'} price-elastic than supply. Who bears the larger economic burden? Explain.`}`,
      parts: [...(w ? [] : [N(L('a', 'P^*'), P), N(L('a', 'Q^*'), Q)]), N(L(y, '\\text{consumers buy}'), d), N(L(y, '\\text{producers sell}'), s), N(L(y, '\\text{government buys}'), G), N(L(z, '\\text{expenditure}'), f * G), ...(w ? [] : [M('(d) The larger burden falls on', ['consumers', 'producers', 'both equally'], o.elastic ? 1 : 0)])],
      sol: T`${w ? '' : T`**(a)** $${A} - ${co(B, 'P')} = ${co(S, 'P')}$ gives $P^* = ${n(P)}$ and $Q^* = ${n(Q)}$. The floor $\$${f}$ is above $\$${d2(P)}$, so it binds.

`}**(${y})** Consumers buy $Q_d(${f}) = ${n(d)}$. Producers sell $Q_s(${f}) = ${n(s)}$ in total. The government buys the difference, $${n(s)} - ${n(d)} = ${n(G)}$.

**(${z})** Expenditure $= ${f} \times ${n(G)} = \$${n(f * G)}$.${w ? '' : T`

**(d)** **${o.elastic ? 'Producers' : 'Consumers'}.** Legal liability does not matter. The less elastic side changes its quantity least, so it absorbs more of the tax.`}`,
    };
  };

  // ---------------------------------------------------------------- assembling an exam
  // a multiple-choice question: [question, four options, index of the right one, explanation]
  FX.mc = (x, src) => {
    const [q, opts, a, sol] = x;
    return { t: 'prob', src, q, parts: [{ mc: opts, a, fixed: true, why: opts.map(() => null) }], sol: `**${'ABCD'[a]}.** ${sol}`, concept: true, mcq: true };
  };
  const ORDERED = /best response is|dominant strategy|surviving strategy|Nash equilibria|dilemma|first units|strictly dominated|Excess capacity|compared with|Demand is|should$|has$/;
  const hash = (t) => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h >>> 3; };
  const mix = (p, seed) => {
    if (!p.mc || ORDERED.test(p.lbl)) return p;
    const r = hash(seed + p.lbl) % p.mc.length, at = p.mc.map((_, i) => (i + r) % p.mc.length);      // rotate
    return Object.assign({}, p, { mc: at.map((i) => p.mc[i]), why: at.map((i) => p.why[i]), a: at.indexOf(p.a) });
  };
  FX.written = (b, src, id) => Object.assign({ t: 'prob', src }, b, { parts: b.parts.map((p) => mix(p, `${id || ''}${src}`)) });
  FX.exam = (id, title, sub, mcs, written) => {
    if (mcs.length !== 15 || written.length !== 15) throw new Error(`${id}: ${mcs.length} + ${written.length} questions`);
    return { id, title, sub, ref: sub, kind: 'mock', fin: '180 minutes · 120 points', steps: [
      C.R(T`**180 minutes, 120 points.** Questions 1–15 are multiple choice (2 points each). Questions 16–30 are multipart written questions (6 points each). Pencil, calculator, and [formula sheet](#/l/sheet) only. Quantities may be fractional.`),
      C.R('### Multiple choice\n\nChoose one answer for each question.'), ...mcs.map((x, i) => FX.mc(x, `Question ${i + 1} · 2 pts`)),
      C.R('### Written questions\n\nWork on paper first, then enter your results.'), ...written.map((b, i) => FX.written(b, `Question ${i + 16} · 6 pts`, id))] };
  };
})();
