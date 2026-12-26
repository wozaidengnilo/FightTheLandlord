// IDs 0..51 are grouped by rank, then suit; 52 and 53 are the two jokers.
const Landlord = (() => {
  const rank = id => id < 52 ? 3 + Math.floor(id / 4) : id - 36;
  const names = ['','','','3','4','5','6','7','8','9','10','J','Q','K','A','2','小王','大王'];
  const ranks = Array.from({ length: 15 }, (_, i) => i + 3);
  const sort = hand => hand.sort((a, b) => b - a);
  const types = { single:'单张', pair:'对子', triple:'三张', bomb:'炸弹', rocket:'王炸',
    one:'三带一', two:'三带一对', straight:'顺子', pairs:'连对', plane:'飞机',
    wings:'飞机带单', couples:'飞机带对', four:'四带二', fourPairs:'四带两对' };

  function group(hand) {
    const g = Array.from({length:18}, () => []);
    for (const id of hand) g[rank(id)].push(id);
    return g;
  }
  function beats(play, last) {
    if (!play) return false;
    if (!last) return true;
    if (last.type === 'rocket') return false;
    if (play.type === 'rocket' || (play.type === 'bomb' && last.type !== 'bomb')) return true;
    return play.type === last.type && play.cards.length === last.cards.length && play.high > last.high;
  }

  function identify(cards, last = null) {
    const n = cards.length;
    if (!n || new Set(cards).size !== n || cards.some(id => !Number.isInteger(id) || id < 0 || id > 53)) return null;
    const g = group(cards), keys = ranks.filter(r => g[r].length);
    const ofSize = k => keys.filter(r => g[r].length === k);
    const result = (type, high) => ({ type, high, cards: sort(cards.slice()) });
    const high = keys.at(-1);
    if (keys.length === 1) return result(['','single','pair','triple','bomb'][n], high);
    if (n === 2 && keys[0] === 16) return result('rocket', 17);
    const three = ofSize(3), four = ofSize(4);
    if (three.length && n === 4) return result('one', three[0]);
    if (three.length && n === 5 && keys.length === 2) return result('two', three[0]);
    if (four.length && n === 6) return result('four', four[0]);
    if (four.length && n === 8 && ofSize(2).length === 2) return result('fourPairs', four[0]);
    if (high <= 14 && high - keys[0] + 1 === keys.length) {
      if (keys.length === n && n >= 5) return result('straight', high);
      if (ofSize(2).length === keys.length && n >= 6) return result('pairs', high);
    }
    // A triple run may itself be a valid response to a plane with single wings.
    let first = null;
    for (const [type, unit] of [['plane',3], ['wings',4], ['couples',5]]) {
      const len = n / unit;
      if (!Number.isInteger(len) || len < 2 || len > three.length) continue;
      if (unit === 5 && ofSize(2).length !== len) continue;
      for (let end = 14; end >= len + 2; end--) {
        let i = 0;
        while (i < len && g[end-i].length === 3) i++;
        if (i !== len) continue;
        const play = result(type, end);
        if (beats(play, last)) return play;
        first ||= play;
      }
    }
    return first;
  }

  // Enumerate only rank combinations. Equivalent suits need just one representative.
  function options(hand, last = null) {
    const g = group(hand), moves = [], seen = new Set();
    const want = (type, size) => !last || (last.type === type && last.cards.length === size);
    function add(ids) {
      const play = identify(ids, last);
      if (!beats(play, last)) return;
      const key = play.cards.map(rank).join(',');
      if (!seen.has(key)) { moves.push(play); seen.add(key); }
    }
    function attach(core, count, unit, start = 3, extra = []) {
      if (!count) { add(core.concat(extra)); return; }
      for (let r = start; r <= 17; r++) {
        if (core.some(id => rank(id) === r)) continue;
        const max = unit === 2 ? Math.min(1, Math.floor(g[r].length/2)) : Math.min(count, g[r].length);
        for (let k = 1; k <= max; k++) attach(core, count-k, unit, r+1, extra.concat(g[r].slice(0,k*unit)));
      }
    }
    for (const r of ranks) {
      const pile = g[r];
      for (let k = 1; k <= pile.length; k++) {
        if (k === 4 || want(['','single','pair','triple'][k], k)) add(pile.slice(0,k));
      }
      if (pile.length >= 3) {
        if (want('one',4)) attach(pile.slice(0,3),1,1);
        if (want('two',5)) attach(pile.slice(0,3),1,2);
      }
      if (pile.length === 4) {
        if (want('four',6)) attach(pile,2,1);
        if (want('fourPairs',8)) attach(pile,2,2);
      }
    }
    if (g[16].length && g[17].length) add([52,53]);
    for (const [k,min,type] of [[1,5,'straight'],[2,3,'pairs'],[3,2,'plane']]) {
      for (let start = 3; start <= 15-min; start++) {
        const run = [];
        for (let r = start; r <= 14 && g[r].length >= k; r++) {
          run.push(...g[r].slice(0,k));
          const n = r-start+1;
          if (n < min) continue;
          if (want(type,run.length)) add(run);
          if (k === 3 && n*4 <= hand.length && want('wings',n*4)) attach(run,n,1);
          if (k === 3 && n*5 <= hand.length && want('couples',n*5)) attach(run,n,2);
        }
      }
    }
    // Prefer finishing, keeping bombs and pairs intact, and shedding long low runs.
    for (const p of moves) {
      const used = group(p.cards);
      let cost = p.high - (last ? 0 : 4*p.cards.length);
      if (['bomb','rocket','four','fourPairs'].includes(p.type)) cost += 65;
      for (const r of ranks) {
        if (!used[r].length) continue;
        if (g[r].length > used[r].length) cost += g[r].length === 4 ? 75 : g[r].length*2;
        if (r >= 16 && g[16].length && g[17].length && p.type !== 'rocket') cost += 42;
        cost += r * (r >= 15 ? 0.55 : 0.03);
      }
      p.cost = p.cards.length === hand.length ? -1000 : cost;
    }
    return moves.sort((a,b) => a.cost-b.cost);
  }

  class Round {
    constructor(first = 0, random = Math.random) {
      const deck = Array.from({length:54}, (_,i) => i);
      for (let i = deck.length-1; i; i--) {
        const j = Math.floor(random()*(i+1));
        [deck[i],deck[j]] = [deck[j],deck[i]];
      }
      this.hands = [0,17,34].map(i => sort(deck.slice(i,i+17)));
      this.kitty = deck.slice(51);
      this.first = this.turn = first;
      this.phase = 'bid';
      this.bidCount = this.base = this.passes = 0;
      this.multiplier = 1;
      this.owner = this.landlord = -1;
      this.actions = [null,null,null];
      this.counts = [0,0,0];
      this.last = null;
      this.used = [];
    }
    bid(value) {
      if (this.phase !== 'bid' || ![0,1,2,3].includes(value) || (value && value <= this.base)) return false;
      this.actions[this.turn] = value ? `${value} 分` : this.base ? '不抢' : '不叫';
      if (value) { this.base = value; this.landlord = this.turn; }
      this.bidCount++;
      if (value === 3 || this.bidCount === 3) {
        if (!this.base) { this.phase = 'redeal'; return true; }
        this.turn = this.landlord;
        this.phase = 'play';
        const hand = this.hands[this.turn];
        hand.push(...this.kitty);
        sort(hand);
        this.actions.fill(null);
      } else this.turn = (this.turn+1)%3;
      return true;
    }
    play(cards) {
      if (this.phase !== 'play') return false;
      const seat = this.turn, hand = this.hands[seat];
      if (!cards.length) {
        if (!this.last) return false;
        this.actions[seat] = '不出';
        if (++this.passes === 2) this.last = null;
      } else {
        const p = identify(cards,this.last);
        if (!beats(p,this.last) || cards.some(id => !hand.includes(id))) return false;
        if (!this.last) this.actions.fill(null);
        this.last = this.actions[seat] = p;
        this.used.push(...p.cards);
        this.owner = seat;
        this.passes = 0;
        this.counts[seat]++;
        if (p.type === 'rocket' || p.type === 'bomb') this.multiplier *= 2;
        this.hands[seat] = hand.filter(id => !cards.includes(id));
        if (!this.hands[seat].length) {
          this.phase = 'over';
          const won = seat === this.landlord;
          this.spring = won ? this.counts.every((n,i) => i === seat || !n) : this.counts[this.landlord] === 1;
          if (this.spring) this.multiplier *= 2;
          const points = this.base * this.multiplier * (won ? 1 : -1);
          this.scores = this.hands.map((_,i) => i === this.landlord ? 2*points : -points);
          return true;
        }
      }
      this.turn = (seat+1)%3;
      this.actions[this.turn] = null;
      return true;
    }
    autoBid() {
      const g = group(this.hands[this.turn]);
      const power = 3*g[17].length + 2*g[16].length + 1.4*g[15].length + 0.5*g[14].length + 3*g.filter(p => p.length === 4).length;
      const value = power >= 7 ? 3 : power >= 5 ? 2 : power >= 3 ? 1 : 0;
      return value > this.base ? value : 0;
    }
    autoPlay() {
      const hand = this.hands[this.turn];
      const moves = options(hand, this.last);
      if (!moves.length) return [];
      let best = moves[0];
      if (best.cards.length === hand.length) return best.cards;
      const farmer = this.turn !== this.landlord;
      const next = (this.turn+1)%3;
      const opponentNext = !farmer || next === this.landlord;
      if (this.last && farmer && this.owner !== this.landlord &&
          (this.hands[this.owner].length <= 2 || this.last.high >= 11 || best.high >= 14 || best.cost >= 50)) return [];
      if (opponentNext && this.hands[next].length === 1) {
        if (!this.last) best = moves.find(p => p.cards.length > 1 && p.cost < 50) || best;
        if (best.type === 'single') best = moves.filter(p => p.type === 'single').sort((a,b) => b.high-a.high)[0];
      }
      if (this.last && best.cost >= 50 && hand.length > 6 && this.hands[this.owner].length > 4) return [];
      return best.cards;
    }
  }
  return { rank, names, types, identify, beats, options, Round };
})();
if (typeof module !== 'undefined') module.exports = Landlord;
