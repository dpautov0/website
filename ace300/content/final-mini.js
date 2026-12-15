/* Mini Exams 1–3 (Fall 2026), retyped with redrawn figures and full worked solutions. */
(function () {
  'use strict';
  const T = String.raw, { N, X, M, L } = FX;
  const mc = (i, p, x) => FX.mc(x, `Question 1(${'abcde'[i]}) · ${p} pts`);
  const wr = (b, i, p) => FX.written(b, `Question ${i} · ${p} pts`, 'mini');
  const V = [1, 9];

  // ---------------------------------------------------------------- figures
  const optFig = EC.graph({ w: 340, h: 250, x: [0, 11], y: [0, 9], xl: 'x_1', yl: 'x_2', xt: [], yt: [], items: [
    { seg: [[0, 8], [10, 0]], cls: 'curve c2' },
    { f: (x) => 9.9 / x, from: 1.15, to: 10.6, cls: 'curve', lab: 'I_1', labX: 10.6, dx: 4, dy: 2, anchor: 'l' },
    { f: (x) => 20 / x, from: 2.3, to: 10.6, cls: 'curve', lab: 'I_2', labX: 10.6, dx: 4, dy: -1, anchor: 'l' },
    { f: (x) => 34 / x, from: 3.9, to: 10.6, cls: 'curve', lab: 'I_3', labX: 10.6, dx: 4, dy: -2, anchor: 'l' },
    { pt: [1.529, 6.777], lab: 'A', at: 'tr' }, { pt: [5, 4], lab: 'B', at: 'tr' }, { pt: [2.6, 3.808], lab: 'C', at: 'bl' }, { pt: [5.8, 5.862], lab: 'D', at: 'tr' }] });
  const ic = (shade) => EC.graph({ w: 340, h: 250, x: [0, 12.5], y: [0, 12.5], xl: 'x_1', yl: 'x_2', xt: [2, 4, 6, 8, 10, 12], yt: [2, 4, 6, 8, 10, 12], items: [
    ...(shade ? [{ poly: [...Array.from({ length: 41 }, (_, i) => { const x = 2.5 + i * 9.5 / 40; return [x, 30 / x]; }), [12, 12]], cls: 'cs' }] : []),
    { f: (x) => 30 / x, from: 2.5, to: 12, cls: 'curve', lab: 'x_2 = 30/x_1', labX: 3.1, dx: 8, dy: -2, anchor: 'l' },
    { pt: [5, 6], lab: 'A', at: 'bl' }, { pt: [8, 5], lab: 'B', at: 'tr' }, { pt: [10, 3], lab: 'C', at: 'tr' }] });
  const slFig = EC.graph({ w: 340, h: 250, x: [0, 27], y: [0, 35], xl: 'x_1', yl: 'x_2', xt: [6, 12, 18, 24], yt: [8, 16, 24, 32], items: [
    { seg: [[0, 32], [12, 0]], cls: 'curve' }, { seg: [[0, 32], [24, 0]], cls: 'curve c2' },
    { f: (x) => 96 / x, from: 2.9, to: 26, cls: 'dim dash' }, { f: (x) => 192 / x, from: 5.8, to: 26, cls: 'dim dash' },
    { pt: [6, 16], lab: 'A', at: 'bl' }, { pt: [12, 16], lab: 'B', at: 'tr' }] });

  // ---------------------------------------------------------------- Mini Exam 1
  const c3 = FX.comp({ al: 1, be: 3, p1: 2, p2: 4, m: 90 });
  const m1 = [
    mc(0, 3, ['Two distinct bundles lie on the same indifference curve. They must:', ['contain the same quantities.', 'cost the same amount.', 'each use the consumer’s entire income.', 'provide the same utility.'], 3, 'An indifference curve collects bundles that give equal utility. It says nothing about cost or income.']),
    mc(1, 3, [T`At an interior bundle on the budget line, $\dfrac{MU_1}{p_1} > \dfrac{MU_2}{p_2}$. Which small spending adjustment increases utility?`, ['Neither adjustment can help.', 'It depends only on total income.', 'More on good 1 and less on good 2.', 'Less on good 1 and more on good 2.'], 2, 'The last dollar spent on good 1 adds more utility than the last dollar spent on good 2, so move spending toward good 1.']),
    mc(2, 3, [T`If $A \succ B$ and $B \succ C$, transitivity implies:`, ['$A \\succ C$', '$B \\sim C$', '$A \\sim C$', '$C \\succ A$'], 0, 'Transitivity carries the ranking through $B$.']),
    Object.assign(mc(3, 3, ['Assume more of either good is preferred. Which labeled bundle in the figure maximizes utility subject to the budget constraint? (The straight line is the budget line.)', ['Bundle A', 'Bundle B', 'Bundle C', 'Bundle D'], 1, '$B$ is where the budget line is tangent to the highest indifference curve it reaches. $A$ is affordable but on a lower curve, $C$ is inside the budget set, and $D$ is not affordable.']), { figHtml: optFig }),
    mc(4, 3, ['A consumer’s utility function gives $U(A) = 12$ and $U(B) = 6$. Which conclusion is justified?', ['A must cost more than B.', 'The consumer prefers A to B.', 'A gives twice as much satisfaction.', 'The consumer is indifferent.'], 1, 'Utility is ordinal: only the ranking matters, not the ratio.']),
    wr({ title: 'Preferences and indifference curves', figs: { p: { svg: ic(false), cap: '' }, s: { svg: ic(true), cap: 'The weakly preferred set: the curve through A and everything above it.' } },
      q: T`A consumer prefers more of either good. The indifference curve through $A = (5, 6)$ is $x_2 = \dfrac{30}{x_1}$. The figure also marks $B = (8, 5)$ and $C = (10, 3)$.

[[fig:p]]

**(a)** [5 pts] Compare $B$ with $A$ and $C$ with $A$, using $\succ$, $\sim$, or $\prec$.

**(b)** [5 pts] On the figure, shade the bundles weakly preferred to $A$. Indicate whether the indifference curve itself is included.`,
      parts: [M('(a) $B$ compared with $A$', ['$B \\succ A$', '$B \\sim A$', '$B \\prec A$'], 0), M('(a) $C$ compared with $A$', ['$C \\succ A$', '$C \\sim A$', '$C \\prec A$'], 1), M('(b) Shade the region', ['on and above the curve', 'above the curve only', 'on and below the curve'], 0)],
      sol: T`**(a)** Compare each bundle with the curve. At $x_1 = 8$ the curve is at $30/8 = 3.75$, and $B$ has 5 units of good 2, so $B$ is above it: $B \succ A$. At $x_1 = 10$ the curve is at 3, so $C$ is on it: $C \sim A$.

**(b)** "Weakly preferred" means at least as good as $A$. Shade everything above the curve, and **include the curve itself**.

[[fig:s]]` }, 2, 10),
    wr({ title: 'Perfect complements', q: T`A consumer has utility $U(x_1, x_2) = \min\{x_1, 3x_2\}$, with $p_1 = 2$, $p_2 = 4$, and $m = 90$.

Find the optimal bundle. State the two conditions you use and show the algebra.`,
      parts: [N('x_1^*', c3.x1), N('x_2^*', c3.x2)],
      sol: T`**Condition 1, no waste:** $x_1 = 3x_2$. **Condition 2, the budget binds:** $2x_1 + 4x_2 = 90$.

Substitute the first into the second: $2(3x_2) + 4x_2 = 10x_2 = 90$, so $x_2^* = 9$ and $x_1^* = 27$.

Check: $2(27) + 4(9) = 90$. The tangency condition does not apply, because the indifference curve has a kink at the optimum.` }, 3, 10),
    wr({ title: 'Perfect substitutes', q: T`A consumer has utility $U(x_1, x_2) = 3x_1 + x_2$, with $p_1 = 4$, $p_2 = 3$, and $m = 48$.

**(a)** [10 pts] Find the optimal bundle. Show the comparison that justifies your choice.

**(b)** [5 pts] With $m = 48$ and $p_2 = 3$, find the price of good 1 at which purchasing positive quantities of both goods can be optimal.`,
      parts: [N(L('a', 'MU_1/p_1'), 0.75), N(L('a', 'MU_2/p_2'), 1 / 3), N(L('a', 'x_1^*'), 12), N(L('a', 'x_2^*'), 0), N(L('b', 'p_1'), 9)],
      sol: T`**(a)** $\dfrac{MU_1}{p_1} = \dfrac34$ is larger than $\dfrac{MU_2}{p_2} = \dfrac13$, so every dollar buys more utility from good 1. Spend all income on it: $x_1^* = 48/4 = 12$ and $x_2^* = 0$.

**(b)** Both goods can be bought only if utility per dollar is equal: $\dfrac{3}{p_1} = \dfrac13$, so $p_1 = 9$. At that price every bundle on the budget line is optimal.` }, 4, 15),
    wr({ title: 'Budget constraints and taxation', figs: { g: { svg: FX.budgetFig(15, 30), cap: '' } },
      q: T`A consumer has \$300 to spend on two goods. The original prices are $p_1 = \$20$ and $p_2 = \$10$. Let $x_1$ and $x_2$ denote the quantities purchased.

**(a)** [5 pts] Write the budget constraint describing the affordable bundles.

**(b)** [10 pts] Find the horizontal intercept, vertical intercept, and slope of the original budget line. Draw the line and label both intercepts.

**(c)** [10 pts] A 10% sales tax is added to the original price of each good. Income remains \$300. Calculate both after-tax prices and write the new budget constraint. Does the budget line rotate or shift in parallel, inward or outward? Explain in one sentence why it changes in this way.`,
      parts: [M('(a) Budget constraint', ['$20x_1 + 10x_2 \\le 300$', '$20x_1 + 10x_2 = 300$', '$10x_1 + 20x_2 \\le 300$', '$20x_1 + 10x_2 \\ge 300$'], 0, [null, 'The equality is the budget line. The affordable set also includes bundles that cost less than $300.'.replace('$300', '\\$300'), 'The prices are attached to the wrong goods.', 'This describes bundles that cost at least \\$300.']),
        N(L('b', 'x_1\\text{ intercept}'), 15), N(L('b', 'x_2\\text{ intercept}'), 30), N(L('b', '\\text{slope}'), -2), N(L('c', 'p_1\\text{ after tax}'), 22), N(L('c', 'p_2\\text{ after tax}'), 11), M('(c) The budget line', ['shifts inward in parallel', 'shifts outward in parallel', 'rotates inward', 'rotates outward'], 0)],
      sol: T`**(a)** $20x_1 + 10x_2 \le 300$. It is an inequality, because the consumer can also spend less than \$300.

**(b)** Horizontal intercept: $300/20 = 15$. Vertical intercept: $300/10 = 30$. Slope: $-p_1/p_2 = -2$.

[[fig:g]]

**(c)** $p_1' = 1.1(20) = 22$ and $p_2' = 1.1(10) = 11$. New constraint: $22x_1 + 11x_2 \le 300$. The line **shifts inward in parallel**: both prices rise by the same percentage, so the relative price and the slope are unchanged, while purchasing power falls.` }, 5, 25),
    wr(FX.cobb({ a: [1, 4], p1: 4, p2: 3, m: 96, pts: [10, 10, 5] }), 6, 25),
  ];

  // ---------------------------------------------------------------- Mini Exam 2
  const m2 = [
    mc(0, 4, [T`A firm has the Cobb–Douglas production function $y = x_1^{0.2}x_2^{0.8}$ and faces constant input prices. As the firm increases output, which statement describes its returns to scale and long-run average cost?`, ['Increasing returns; rising long-run AC.', 'Constant returns; constant long-run AC.', 'Decreasing returns; falling long-run AC.', 'Constant returns; rising long-run AC.'], 1, T`The exponents sum to $0.2 + 0.8 = 1$: doubling both inputs doubles output and cost, so average cost stays constant.`]),
    mc(1, 4, ['After the price of a good increases, equivalent variation (EV) measures the income adjustment that would move the consumer to which utility level, using which prices?', ['Original utility, new prices', 'Original utility, original prices', 'New utility, new prices', 'New utility, original prices'], 3, 'EV is the income change at the original prices that hurts the consumer as much as the price increase does. CV uses the original utility and the new prices.']),
    mc(2, 4, ['At a particular output level, marginal cost (MC) exceeds average total cost (ATC). As output increases slightly, what happens to ATC?', ['ATC increases.', 'ATC decreases.', 'ATC remains unchanged.', 'The direction cannot be determined.'], 0, 'A unit that costs more than the average pulls the average up.']),
    mc(3, 4, [T`A firm produces output using two inputs according to $y = \min\{3x_1, 2x_2\}$. The price of input 1 is \$4 and the price of input 2 is \$3. Which input bundle $(x_1, x_2)$ minimizes the cost of producing 18 units of output?`, ['$(18, 9)$', '$(9, 6)$', '$(6, 9)$', '$(6, 18)$'], 2, T`No waste: $3x_1 = 18$ and $2x_2 = 18$, so $x_1 = 6$ and $x_2 = 9$. Input prices do not affect the proportions.`]),
    mc(4, 4, ['At a given output and unchanged input prices, how does minimum long-run production cost compare with the cost of producing that output using a fixed plant in the short run?', ['Long-run cost is always lower.', 'Long-run cost cannot be higher.', 'Both costs must be equal.', 'Short-run cost must be lower.'], 1, 'In the long run the firm can choose any plant, including the one it has now. So long-run cost is never higher, and the two are equal if the fixed plant is already the best one.']),
    wr(FX.costFn({ F: 64, c: 20, g: 4, lr: { c: 42, g: 12 }, pts: [7, 7] }), 2, 14),
    wr(FX.market({ A: [32, 2], B: [16, 4], P: 12, pts: [4, 7, 6, 5] }), 3, 22),
    wr(FX.surplus({ a: 18, b: 1, p: 6, pn: 10, pts: [4, 4, 2] }), 4, 10),
    wr(FX.slutsky({ a: [1, 2], m: 96, p2: 3, p: 8, pn: 4, pts: [4, 6, 8], figs: { p: { svg: slFig, cap: 'Blue: original budget line. Orange: new budget line. Dashed: indifference curves.' } } }), 5, 18),
    wr(FX.costMin({ w1: 16, w2: 9, y: 24, pts: [3, 10, 3] }), 6, 16),
  ];

  // ---------------------------------------------------------------- Mini Exam 3
  const m3 = [
    mc(0, 4, ['A business has annual revenue of \\$100,000 and explicit costs of \\$70,000. Its owner gives up a \\$25,000 salary elsewhere and has no other implicit costs. What are accounting profit and economic profit, respectively?', ['\\$30,000; \\$30,000', '\\$5,000; \\$30,000', '\\$30,000; \\$5,000', '\\$5,000; \\$5,000'], 2, T`Accounting profit is $100{,}000 - 70{,}000 = 30{,}000$. Economic profit also subtracts the implicit cost: $30{,}000 - 25{,}000 = 5{,}000$.`]),
    mc(1, 4, ['A competitive firm uses labor as its only variable input and has diminishing marginal product of labor. The wage rises while output price is unchanged. If the firm continues operating, what happens to optimal labor use and output?', ['Both decrease.', 'Both increase.', 'Labor rises; output falls.', 'Neither changes.'], 0, T`The firm hires until $p \cdot MP_L = w$. A higher wage requires a higher marginal product, which means less labor, and less labor means less output.`]),
    mc(2, 4, ['With identical firms, free entry and exit, and constant input prices, which supply curve is horizontal at minimum long-run average cost?', ['Short-run market supply.', 'An individual firm’s short-run supply.', 'An individual firm’s long-run supply.', 'Long-run market supply.'], 3, 'Entry and exit push the price back to minimum LRAC at any market quantity.']),
    mc(3, 4, ['In a competitive market with downward-sloping demand and upward-sloping supply, demand is less price-elastic than supply. A per-unit tax is legally imposed on producers. Who bears the larger economic tax burden?', ['Producers; the tax was imposed on them.', 'Consumers; demand is less elastic.', 'Producers; supply is more elastic.', 'Both groups bear an equal burden.'], 1, 'The less elastic side bears more of the tax. Who legally pays it does not matter.']),
    mc(4, 4, [T`At its profit-maximizing output, a single-price monopolist charges \$40 and has marginal cost of \$20. What are its Lerner index, $L$, and own-price elasticity of demand, $\varepsilon_p$?`, ['$L = 2$; $\\varepsilon_p = -0.5$', '$L = 0.5$; $\\varepsilon_p = -0.5$', '$L = 0.5$; $\\varepsilon_p = -2$', '$L = 2$; $\\varepsilon_p = -2$'], 2, T`$L = (40 - 20)/40 = 0.5$, and $L = -1/\varepsilon_p$ gives $\varepsilon_p = -2$.`]),
    wr(FX.shutdown({ P: 18, F: 100, c: 18, g: 6, pts: [6, 8] }), 2, 14),
    wr(FX.support({ A: 120, B: 4, S: 2, f: 24, pts: [6, 4] }), 3, 10),
    wr(FX.longRun({ d: 1, c: 0, F: 36, A: 240, B: 10, pts: [6, 3, 3] }), 4, 12),
    wr(FX.monoTax({ a: 36, k: 2, v: 50, pts: [6, 8, 4, 10] }), 5, 28),
    wr(FX.natMono({ a: 30, F: 64, c: 10, pts: [8, 3, 5] }), 6, 16),
  ];

  const mini = (k, sub, p, steps) => ({ id: `mini-${k}`, title: `Mini Exam ${k}`, sub, ref: sub, kind: 'exam', fin: '50 minutes · 100 points', steps: [
    C.R(T`**50 minutes, 100 points.** Question 1 has five multiple-choice parts (${p} points each). Questions 2–6 are written. Pencil, calculator, and [formula sheet](#/l/sheet) only. Quantities may be fractional.`),
    C.R('### Question 1: conceptual understanding\n\nChoose one answer for each part.'), ...steps.slice(0, 5), C.R('### Written questions\n\nWork on paper first, then enter your results.'), ...steps.slice(5)] });
  C.unit({ id: 'mini', exam: 'final', num: 'ACE 300', title: 'Mini Exams 1–3', lessons: [
    mini(1, 'Consumer choice', 3, m1), mini(2, 'Demand, welfare, production, and cost', 4, m2), mini(3, 'Competitive firms, policy, and monopoly', 4, m3)] });

  // ---------------------------------------------------------------- formula sheet (what the mini-exam sheets printed)
  C.unit({ id: 'ref', exam: 'final', num: 'ACE 300', title: 'Reference', lessons: [{ id: 'sheet', title: 'Formula sheet', ref: 'Combined from the mini-exam sheets', kind: 'read', steps: [C.R(T`
This combines the formula sheets from the mini exams. The final has its own sheet; the official copy is on Canvas under Files.

### Algebra and derivatives

| Item | Formula |
|---|---|
| Line | $y = mx + b$, with $m = \dfrac{y_2 - y_1}{x_2 - x_1}$ |
| Dividing fractions | $\dfrac{a}{b} \div \dfrac{c}{d} = \dfrac{ad}{bc}$ |
| Quadratic formula | $x = \dfrac{-b \pm \sqrt{b^2 - 4ac}}{2a}$ |
| Exponents | $x^rx^s = x^{r+s}$, $x^r/x^s = x^{r-s}$, $(x^r)^s = x^{rs}$, $x^{-r} = 1/x^r$ |
| Areas | rectangle $bh$, triangle $\tfrac12bh$, trapezoid $\tfrac12(b_1 + b_2)h$ |
| Power rule | $\dfrac{d}{dx}x^r = rx^{r-1}$ |
| Product rule | $f'(x)g(x) + f(x)g'(x)$ |

### Consumers and demand

| Item | Formula |
|---|---|
| Cobb–Douglas demand, $U = x_1^ax_2^{1-a}$ | $x_1^* = am/p_1$, $x_2^* = (1 - a)m/p_2$ |
| Market demand | $Q(P) = \sum q_i(P)$ |
| Own-price elasticity | $\varepsilon_p = \dfrac{dQ}{dP}\cdot\dfrac{P}{Q}$ |
| Constant elasticity | $Q = kP^{-e}$ gives $\varepsilon_p = -e$ |
| Consumer surplus | area below demand and above the consumer price |

### Production and cost

| Item | Formula |
|---|---|
| Marginal product | $MP_i = \partial f/\partial x_i$ |
| Cost-minimizing tangency | $MP_1/MP_2 = w_1/w_2$, with $f(x_1, x_2) = y$ |
| Total cost | $TC = F + VC$ |
| Average costs | $AFC = F/q$, $AVC = VC/q$, $ATC = AFC + AVC$ |
| Marginal cost | $MC = dTC/dq = dVC/dq$ |

### Firms and markets

| Item | Formula |
|---|---|
| Economic profit | $\pi = TR - TC = (P - AC)q$, counting explicit and implicit costs |
| Output choice | $MR = MC$; for a price taker, $P = MC$ |
| Input choice | $p \cdot MP_i = w_i$ |
| Producer surplus | $PS = TR - VC$ and $\pi = PS - F$ |
| Identical firms | $Q = nq$ and $n = Q/q$ |

### Monopoly, taxes, and welfare

| Item | Formula |
|---|---|
| Marginal revenue | $MR = P(Q) + Q\,\dfrac{dP}{dQ}$; for $P = a - bQ$, $MR = a - 2bQ$ |
| Marginal revenue and elasticity | $MR = P\left(1 + \dfrac{1}{\varepsilon_p}\right)$ |
| Lerner index | $L = \dfrac{P - MC}{P} = -\dfrac{1}{\varepsilon_p}$ at the untaxed optimum |
| Per-unit tax | $P_c - P_p = t$ |
| Ad valorem tax | $P_p = (1 - v)P_c$ |
| Tax revenue | $G = (P_c - P_p)Q$ |
| Government purchases | price $\times$ quantity bought |
| Total welfare | $W = CS + PS$, plus $G$ if it applies |
`)] }] });
})();
