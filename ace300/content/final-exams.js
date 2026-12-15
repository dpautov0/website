/* Practice Finals 1–10. Every written question is a builder call (js/final-kit.js): change a number and the question, the
   answers and the solution all follow. Finals 1–5 are the supplied papers; 6–10 use the same blueprint with new questions. */
(function () {
  'use strict';
  const f = (d, c) => ({ d, c });                                   // a firm's cost: d q^2 + c q
  const oil = (o, cheat) => [FX.cournot(o), FX.cartel(Object.assign({ cheat }, o))];
  const mon = (o) => [FX.mcShort(o), FX.mcLong(o)];

  const w1 = [
    FX.game({ story: 'Two gas stations on the same corner simultaneously choose a High or Low price.', A: 'Station 1', B: 'Station 2', r: ['High', 'Low'], pay: [[[10, 10], [2, 14]], [[14, 2], [5, 5]]] }),
    FX.iesds({ story: 'Two firms simultaneously choose a strategy.', A: 'Firm 1', B: 'Firm 2', r: ['Up', 'Middle', 'Down'], c: ['Left', 'Center', 'Right'], who: 1, pay: [[[4, 3], [5, 1], [6, 2]], [[2, 1], [8, 4], [3, 6]], [[3, 0], [9, 6], [2, 8]]] }),
    ...oil({ a: 150, f: [f(0, 30), f(0.5, 10)] }),
    FX.diff({ story: 'Two coffee chains in the same town sell similar but not identical drinks.', a: [100, 100], s: 2, r: 1, c: [20, 20] }),
    ...mon({ a: 90, s: 3, d: 1, c: 10, F: 100 }),
    FX.cobb({ a: [1, 3], p1: 2, p2: 4, m: 60 }),
    FX.compSub({ comp: { al: 1, be: 2, p1: 2, p2: 4, m: 80 }, sub: { a: 2, b: 1, p1: 5, p2: 2, m: 40 } }),
    FX.slutsky({ a: [1, 2], m: 120, p2: 4, p: 6, pn: 3 }),
    FX.market({ A: [40, 2], B: [30, 3], P: 12 }),
    FX.costMin({ w1: 4, w2: 9, y: 30 }),
    FX.shutdown({ P: 10, F: 120, c: 20, g: 8, biz: [150000, 90000, 40000] }),
    FX.monoTax({ a: 120, k: 1, v: 25 }),
    FX.natMono({ a: 50, F: 300, c: 10 }),
  ];
  const w2 = [
    FX.game({ story: 'Two tech firms simultaneously choose which charging standard (A or B) to build into their devices. Each prefers that both use the same standard, but they disagree about which.', A: 'Firm 1', B: 'Firm 2', r: ['Standard A', 'Standard B'], pay: [[[9, 6], [1, 1]], [[0, 0], [6, 9]]] }),
    FX.iesds({ story: 'Two airlines simultaneously set a fare level on the same route.', A: 'Airline 1', B: 'Airline 2', r: ['Low', 'Mid', 'High'], c: ['Low', 'Mid', 'High'], pay: [[[5, 5], [8, 3], [10, 2]], [[3, 8], [7, 7], [12, 4]], [[2, 10], [4, 12], [9, 9]]] }),
    ...oil({ a: 120, f: [f(1, 0), f(1, 0)] }),
    FX.diff({ story: 'Two breweries sell craft beers.', a: [115, 90], s: 2, r: 1, c: [20, 10] }),
    ...mon({ a: 44, s: 1.5, d: 0.5, c: 4, F: 50 }),
    FX.cobb({ a: [3, 4], p1: 3, p2: 4, m: 120 }),
    FX.budget({ m: 240, p1: 12, p2: 8, t: 25 }),
    FX.slutsky({ a: [1, 2], m: 96, p2: 6, p: 2, pn: 4 }),
    FX.market({ A: [24, 1], B: [60, 5], P: 6 }),
    FX.costFn({ F: 50, c: 30, g: 3, lr: { c: 48, g: 8 } }),
    FX.longRun({ d: 2, c: 0, F: 50, A: 500, B: 10 }),
    FX.monoTax({ a: 72, b: 2, k: 2, v: 50 }),
    FX.support({ A: 150, B: 5, S: 5, f: 18 }),
  ];
  const w3 = [
    FX.game({ story: 'Two retailers simultaneously decide whether to Advertise or Not advertise this season.', A: 'Retailer 1', B: 'Retailer 2', r: ['Advertise', 'Not'], pay: [[[6, 4], [9, 5]], [[4, 7], [7, 3]]] }),
    FX.iesds({ story: 'Two players simultaneously choose a strategy.', A: 'Player 1', B: 'Player 2', r: ['A', 'B', 'C'], c: ['X', 'Y', 'Z'], pay: [[[4, 2], [1, 3], [5, 1]], [[2, 4], [3, 5], [1, 2]], [[3, 0], [0, 4], [4, 3]]] }),
    ...oil({ a: 88, f: [f(0.5, 0), f(1, 0)] }),
    FX.diff({ story: 'Two smartphone makers sell competing phones.', a: [106, 88], s: 3, r: 2, c: [30, 20] }),
    ...mon({ a: 80, s: 2.5, d: 2, c: 8, F: 72 }),
    FX.cobb({ a: [1, 2], p1: 5, p2: 10, m: 200 }),
    FX.compSub({ comp: { al: 3, be: 1, p1: 2, p2: 1, m: 50 }, sub: { a: 1, b: 3, p1: 2, p2: 4, m: 36 } }),
    FX.slutsky({ a: [1, 4], m: 160, p2: 6, p: 4, pn: 2 }),
    FX.market({ A: [50, 5], B: [36, 2], P: 12 }),
    FX.costMin({ w1: 25, w2: 4, y: 20 }),
    FX.shutdown({ P: 12, F: 90, c: 40, g: 10, biz: [80000, 65000, 30000] }),
    FX.monoTax({ a: 96, k: 2, v: 50 }),
    FX.natMono({ a: 40, F: 260, c: 4 }),
  ];
  const w4 = [
    FX.game({ story: 'Two members of a cartel each decide whether to Comply with their output quota or Cheat (produce more).', A: 'Firm 1', B: 'Firm 2', r: ['Comply', 'Cheat'], pay: [[[20, 20], [12, 26]], [[26, 12], [15, 15]]] }),
    FX.iesds({ story: 'Two firms simultaneously choose an advertising medium.', A: 'Firm 1', B: 'Firm 2', r: ['None', 'Radio', 'TV'], c: ['None', 'Radio', 'TV'], who: 1, pay: [[[6, 6], [2, 8], [1, 9]], [[8, 2], [5, 5], [3, 6]], [[9, 1], [6, 3], [4, 4]]] }),
    ...oil({ a: 135, f: [f(0, 25), f(0.5, 10)] }),
    FX.diff({ story: 'Two streaming services sell subscription bundles, with quantities in thousands.', a: [90, 70], s: 1, r: 0.5, c: [20, 15] }),
    ...mon({ a: 14, s: 1.5, d: 0.5, c: 6, F: 32 }),
    FX.cobb({ a: [2, 3], p1: 4, p2: 5, m: 90 }),
    FX.budget({ m: 360, p1: 30, p2: 12, t: 20 }),
    FX.slutsky({ a: [3, 5], m: 100, p2: 4, p: 6, pn: 3 }),
    FX.market({ A: [60, 3], B: [20, 2], P: 8 }),
    FX.costFn({ F: 80, c: 24, g: 5, lr: { c: 60, g: 10 } }),
    FX.longRun({ d: 1, c: 4, F: 64, A: 400, B: 12 }),
    FX.monoTax({ a: 120, b: 2, k: 2, v: 25 }),
    FX.support({ A: 200, B: 4, S: 6, f: 25 }),
  ];
  const w5 = [
    FX.game({ story: 'A firm decides whether to Comply with an environmental rule or Violate it. At the same time, a regulator decides whether to Inspect or Not inspect.', A: 'Firm', B: 'Regulator', r: ['Comply', 'Violate'], c: ['Inspect', 'Not inspect'], pay: [[[5, 2], [5, 4]], [[1, 5], [8, 1]]] }),
    FX.iesds({ story: 'Two firms simultaneously choose a product design.', A: 'Firm 1', B: 'Firm 2', r: ['Basic', 'Standard', 'Premium'], c: ['Basic', 'Standard', 'Premium'], pay: [[[3, 3], [2, 5], [1, 1]], [[5, 2], [4, 4], [3, 1]], [[2, 0], [1, 2], [0, 0]]] }),
    ...oil({ a: 100, f: [f(0, 10), f(0, 25)] }, 1),
    FX.diff({ story: 'Two bakeries sell bread; Firm 2 uses more expensive ingredients.', a: [100, 100], s: 2, r: 1, c: [16, 34] }),
    ...mon({ a: 76, s: 3, d: 1, c: 12, F: 64 }),
    FX.cobb({ a: [1, 4], p1: 2, p2: 3, m: 120 }),
    FX.compSub({ comp: { al: 2, be: 1, p1: 4, p2: 3, m: 100 }, sub: { a: 4, b: 1, p1: 6, p2: 2, m: 60 } }),
    FX.slutsky({ a: [1, 2], m: 200, p2: 10, p: 5, pn: 10 }),
    FX.market({ A: [30, 1], B: [45, 3], P: 7.5 }),
    FX.costMin({ w1: 9, w2: 1, y: 12 }),
    FX.shutdown({ P: 30, F: 200, c: 36, g: 6, biz: [120000, 70000, 50000] }),
    FX.monoTax({ a: 80, k: 3, v: 50 }),
    FX.natMono({ a: 60, F: 175, c: 20 }),
  ];

  // ---------------------------------------------------------------- new written sections
  const w6 = [
    FX.game({ story: 'Two food trucks simultaneously choose where to park for lunch: the Quad or the Stadium. Parking in the same place splits the crowd.', A: 'Truck 1', B: 'Truck 2', r: ['Quad', 'Stadium'], pay: [[[3, 3], [8, 6]], [[6, 8], [2, 2]]] }),
    FX.iesds({ story: 'Two ethanol producers simultaneously choose a plant size.', A: 'Producer 1', B: 'Producer 2', r: ['Small', 'Medium', 'Large'], c: ['Small', 'Medium', 'Large'], pay: [[[4, 4], [3, 6], [1, 7]], [[6, 3], [5, 5], [2, 4]], [[7, 1], [4, 2], [0, 0]]] }),
    ...oil({ story: 'Two fertilizer firms sell an identical product and choose quantities simultaneously (Cournot).', a: 140, b: 2, f: [f(0, 20), f(0, 32)] }, 1),
    FX.diff({ story: 'Two dairies sell competing brands of yogurt.', a: [130, 110], s: 2, r: 1, c: [20, 30] }),
    ...mon({ story: 'A campus bakery in a monopolistically competitive market', a: 66, s: 1.5, d: 0.5, c: 10, F: 98 }),
    FX.cobb({ a: [2, 5], p1: 4, p2: 6, m: 120 }),
    FX.budget({ m: 360, p1: 20, p2: 15, t: 20 }),
    FX.slutsky({ a: [1, 2], m: 144, p2: 6, p: 6, pn: 3 }),
    FX.market({ A: [45, 3], B: [24, 4], P: 9 }),
    FX.costFn({ F: 72, c: 36, g: 6, lr: { c: 75, g: 12 } }),
    FX.shutdown({ P: 20, F: 150, c: 52, g: 12, biz: [240000, 170000, 85000] }),
    FX.monoTax({ a: 120, k: 2, v: 50 }),
    FX.natMono({ story: 'A natural monopoly runs a town’s water system.', a: 70, F: 500, c: 10 }),
  ];
  const w7 = [
    FX.game({ story: 'Two farms draw irrigation water from the same aquifer. Each simultaneously chooses to Conserve or Overpump.', A: 'Farm 1', B: 'Farm 2', r: ['Conserve', 'Overpump'], pay: [[[12, 12], [4, 15]], [[15, 4], [6, 6]]] }),
    FX.iesds({ story: 'Two grocery chains simultaneously choose a strategy for entering a new town.', A: 'Chain 1', B: 'Chain 2', r: ['Top', 'Middle', 'Bottom'], c: ['Left', 'Center', 'Right'], who: 1, pay: [[[3, 2], [1, 4], [4, 1]], [[5, 5], [2, 3], [6, 2]], [[4, 6], [6, 1], [1, 0]]] }),
    ...oil({ story: 'Two firms with the same technology sell bottled water and choose quantities simultaneously (Cournot).', a: 130, f: [f(0.5, 10), f(0.5, 10)] }),
    FX.diff({ story: 'Two meal-kit companies sell competing weekly boxes.', a: [120, 104], s: 1, r: 0.5, c: [24, 20] }),
    ...mon({ story: 'A hair salon in a monopolistically competitive market', a: 35, s: 4, d: 0.5, c: 8, F: 72 }),
    FX.cobb({ a: [1, 3], p1: 5, p2: 2, m: 90 }),
    FX.compSub({ comp: { al: 1, be: 4, p1: 3, p2: 8, m: 100 }, sub: { a: 5, b: 2, p1: 4, p2: 2, m: 60 } }),
    FX.slutsky({ a: [1, 4], m: 240, p2: 9, p: 5, pn: 10 }),
    FX.market({ A: [20, 1], B: [60, 5], P: 5 }),
    FX.costMin({ w1: 16, w2: 4, y: 30 }),
    FX.longRun({ d: 3, c: 2, F: 48, A: 600, B: 10 }),
    FX.monoTax({ a: 120, k: 3, v: 25 }),
    FX.support({ A: 240, B: 6, S: 2, f: 35 }),
  ];
  const w8 = [
    FX.game({ story: 'Two gyms simultaneously choose to offer a Discount or keep the Regular price.', A: 'Gym 1', B: 'Gym 2', r: ['Discount', 'Regular'], pay: [[[7, 5], [10, 3]], [[4, 6], [8, 9]]] }),
    FX.iesds({ story: 'Two seed companies simultaneously choose a research program.', A: 'Company 1', B: 'Company 2', r: ['A', 'B', 'C'], c: ['X', 'Y', 'Z'], pay: [[[5, 1], [2, 3], [3, 2]], [[4, 4], [3, 5], [1, 0]], [[3, 6], [1, 2], [6, 1]]] }),
    ...oil({ story: 'Two grain elevators sell an identical service and choose quantities simultaneously (Cournot).', a: 142, f: [f(0, 46), f(1, 10)] }),
    FX.diff({ story: 'Two toy makers sell competing building sets.', a: [110, 96], s: 3, r: 2, c: [20, 18] }),
    ...mon({ story: 'A neighborhood restaurant in a monopolistically competitive market', a: 120, s: 5, d: 4, c: 12, F: 144 }),
    FX.cobb({ a: [3, 5], p1: 3, p2: 8, m: 160 }),
    FX.budget({ m: 240, p1: 6, p2: 10, t: 25 }),
    FX.slutsky({ a: [2, 5], m: 150, p2: 9, p: 6, pn: 3 }),
    FX.surplus({ a: 40, b: 2, p: 10, pn: 16 }),
    FX.costFn({ F: 90, c: 28, g: 4, lr: { c: 50, g: 10 } }),
    FX.shutdown({ P: 15, F: 60, c: 41, g: 10, biz: [95000, 60000, 35000] }),
    FX.monoTax({ a: 180, k: 2, v: 20 }),
    FX.natMono({ story: 'A natural monopoly operates a regional power line.', a: 45, F: 256, c: 5 }),
  ];
  const w9 = [
    FX.game({ story: 'An unlicensed vendor chooses to sell Downtown or on Campus. At the same time, a permit officer chooses which of the two places to patrol.', A: 'Vendor', B: 'Officer', r: ['Downtown', 'Campus'], pay: [[[2, 6], [9, 3]], [[8, 2], [4, 7]]] }),
    FX.iesds({ story: 'Two furniture makers simultaneously choose a quality level.', A: 'Maker 1', B: 'Maker 2', r: ['Low', 'Mid', 'High'], c: ['Low', 'Mid', 'High'], who: 1, pay: [[[6, 1], [5, 2], [3, 3]], [[7, 4], [6, 3], [4, 6]], [[5, 5], [8, 1], [2, 7]]] }),
    ...oil({ story: 'Two quarries sell identical gravel and choose quantities simultaneously (Cournot).', a: 115, f: [f(1, 0), f(2, 0)] }),
    FX.diff({ story: 'Two outdoor brands sell competing backpacks.', a: [120, 104], s: 4, r: 2, c: [24, 20] }),
    ...mon({ story: 'A boutique hotel in a monopolistically competitive market', a: 164, s: 8, d: 1, c: 20, F: 144 }),
    FX.cobb({ a: [1, 2], p1: 8, p2: 5, m: 160 }),
    FX.compSub({ comp: { al: 3, be: 2, p1: 4, p2: 2, m: 70 }, sub: { a: 3, b: 4, p1: 6, p2: 5, m: 90 } }),
    FX.slutsky({ a: [1, 2], m: 160, p2: 8, p: 4, pn: 8 }),
    FX.market({ A: [30, 2], B: [48, 6], P: 10 }),
    FX.costMin({ w1: 25, w2: 9, y: 30 }),
    FX.longRun({ d: 1, c: 10, F: 81, A: 870, B: 15 }),
    FX.monoTax({ a: 96, b: 0.5, k: 1, v: 40 }),
    FX.support({ A: 180, B: 3, S: 6, f: 24, elastic: true }),
  ];
  const w10 = [
    FX.game({ story: 'Two hospitals simultaneously choose a records format, X or Y. Sharing patient records is easier when the formats match.', A: 'Hospital 1', B: 'Hospital 2', r: ['Format X', 'Format Y'], pay: [[[10, 7], [2, 3]], [[3, 2], [6, 8]]] }),
    FX.iesds({ story: 'Two ride-share firms simultaneously choose a pricing plan.', A: 'Firm 1', B: 'Firm 2', r: ['A', 'B', 'C'], c: ['X', 'Y', 'Z'], pay: [[[2, 3], [6, 1], [1, 2]], [[3, 5], [4, 2], [5, 4]], [[1, 4], [3, 0], [4, 6]]] }),
    ...oil({ story: 'Two lumber mills sell identical boards and choose quantities simultaneously (Cournot).', a: 136, f: [f(0.5, 20), f(0, 44)] }, 1),
    FX.diff({ story: 'Two headphone makers sell competing models.', a: [94, 90], s: 1.5, r: 1, c: [20, 28] }),
    ...mon({ story: 'A coffee roaster in a monopolistically competitive market', a: 118, s: 3, d: 1, c: 6, F: 196 }),
    FX.cobb({ a: [3, 4], p1: 5, p2: 2, m: 80 }),
    FX.compSub({ comp: { al: 1, be: 1, p1: 7, p2: 5, m: 96 }, sub: { a: 6, b: 5, p1: 4, p2: 5, m: 80 } }),
    FX.slutsky({ a: [3, 4], m: 80, p2: 2, p: 5, pn: 3 }),
    FX.market({ A: [36, 6], B: [50, 2.5], P: 10 }),
    FX.costMin({ w1: 1, w2: 16, y: 20 }),
    FX.shutdown({ P: 25, F: 110, c: 30, g: 8, biz: [310000, 220000, 60000] }),
    FX.monoTax({ a: 120, k: 4, v: 50 }),
    FX.natMono({ story: 'A natural monopoly runs a commuter rail line.', a: 90, F: 800, c: 30 }),
  ];

  const W = [w1, w2, w3, w4, w5, w6, w7, w8, w9, w10], mc = window.FINMC.concat(window.FINMC2);
  C.unit({ id: 'fin', exam: 'final', num: 'ACE 300', title: 'Practice finals',
    lessons: W.map((w, i) => FX.exam(`final-${i + 1}`, `Practice Final ${i + 1}`, '30 questions · 120 points · 3 hours', mc[i], w)) });
})();
