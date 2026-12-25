const test = require('node:test');
const assert = require('node:assert/strict');
const {Round, identify, options, beats} = require('../src/rules');
function cards(str) {
  const used = {};
  return [...str].map(ch => {
    const i = '3456789TJQKA2xy'.indexOf(ch);
    used[i] = (used[i] || 0) + 1;
    return i < 13 ? 4*i + used[i]-1 : i+39;
  });
}
const check = str => identify(cards(str));
test('legal shapes, forbidden runs, and bomb precedence', () => {
  for (const [s,t] of Object.entries({ '3':'single','33':'pair','333':'triple','3334':'one','33344':'two',
    '3333':'bomb','xy':'rocket','34567':'straight','334455':'pairs','333444':'plane',
    '33344455':'wings','3334445566':'couples','333344':'four','33334455':'fourPairs'})) {
    assert.equal(check(s).type,t,s);
    assert.ok(options(cards(s)).some(p => p.type === t && p.cards.length === s.length),s);
  }
  for (const s of ['3456','JQKA2','QQKKAA22','3344','33344445','33344556','33334444','2x']) assert.equal(check(s),null,s);
  assert.ok(beats(check('xy'),check('2222')));
  assert.ok(!beats(check('2222'),check('xy')));
  assert.ok(beats(check('3333'),check('22')));
  assert.ok(!beats(check('456789'),check('34567')));
  assert.ok(beats(check('4445556677'),check('3334445566')));
  assert.ok(!beats(check('44455567'),check('3334445566')));
  assert.equal(identify([1,1]),null);
});
test('bid order, ownership, illegal plays and returning the lead', () => {
  const g = new Round();
  g.bid(0); g.bid(0); g.bid(0);
  assert.equal(g.phase,'redeal');
  const r = new Round(2);
  r.bid(2); assert.equal(r.bid(1),false); r.bid(3);
  assert.equal(r.landlord,0); assert.equal(r.hands[0].length,20);
  assert.equal(r.play([]),false);
  assert.equal(r.play([r.hands[1][0]]),false);
  assert.equal(r.play([r.hands[0][0],r.hands[0][0]]),false);
  r.play([r.hands[0][0]]); r.play([]); r.play([]);
  assert.equal(r.turn,0); assert.equal(r.last,null); assert.equal(r.play([]),false);
});
test('spring, reverse spring and doubled bombs', () => {
  const a = new Round(); a.bid(3); a.hands[0] = cards('4444'); a.play(cards('4444'));
  assert.deepEqual(a.scores,[24,-12,-12]);
  const b = new Round(); b.bid(3); b.hands = [cards('34'),cards('6'),cards('7')]; b.play(cards('3')); b.play(cards('6'));
  assert.deepEqual(b.scores,[-12,6,6]);
});
test('200 seeded games conserve every card, terminate and settle to zero', () => {
  let seed = 1314;
  const rng = () => (seed = seed*16807%2147483647)/2147483647;
  for (let i=0; i<200; i++) {
    const r = new Round(i%3,rng);
    while (r.phase === 'bid') assert.ok(r.bid(r.autoBid()));
    if (r.phase === 'redeal') continue;
    let turns = 0;
    while (r.phase === 'play') {
      assert.ok(++turns < 163);
      assert.ok(r.play(r.autoPlay()));
      const all = [...r.used,...r.hands.flat()];
      assert.equal(all.length,54); assert.equal(new Set(all).size,54);
    }
    assert.equal(r.hands[r.turn].length,0);
    assert.ok(r.scores[r.turn] > 0);
    assert.equal(r.scores.reduce((a,b) => a+b),0);
  }
});
