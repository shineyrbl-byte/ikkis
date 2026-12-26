// Blackjack: six decks, dealer stands on every 17, blackjack pays 3 to 2, double any two cards, split once.
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], SUITS = '♣♦♥♠', START = 1000, MIN = 10;
export const value = (c) => Math.min(10, (c >> 2) + 1); // aces count 1 here
export function total(cards) { let n = cards.reduce((a, c) => a + value(c), 0), soft = false; if (n <= 11 && cards.some((c) => value(c) === 1)) { n += 10; soft = true; } return { n, soft }; }
export const natural = (h) => h.cards.length === 2 && !h.split && total(h.cards).n === 21;
export function shoe(rand = Math.random, decks = 6) { const d = Array.from({ length: 52 * decks }, (_, i) => i % 52); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; }
export const newGame = (chips = START, rand = Math.random) => ({ rand, shoe: shoe(rand), chips, dealer: [], hands: [], at: 0, stage: 'bet', win: 0, fresh: true });
export function deal(g, bet) {
  const b = Math.floor(bet); if (g.stage === 'play') throw new Error('Finish this hand first.'); if (!(b >= MIN && b <= g.chips)) throw new Error('Not enough chips for that bet.'); g.fresh = g.shoe.length < 78; if (g.fresh) g.shoe = shoe(g.rand); g.chips -= b; g.win = 0; const d = () => g.shoe.pop(), a = d(), x = d(), c = d(), y = d(); g.hands = [{ cards: [a, c], bet: b, done: false }]; g.dealer = [x, y]; g.at = 0; g.stage = 'play'; if (natural(g.hands[0]) || total(g.dealer).n === 21) finish(g); return g;
}
export const can = (g) => { const h = g.hands[g.at], play = g.stage === 'play', two = play && h.cards.length === 2; return { hit: play, stand: play, double: two && g.chips >= h.bet && !h.aces, split: two && g.hands.length === 1 && value(h.cards[0]) === value(h.cards[1]) && g.chips >= h.bet }; };
export function act(g, m) {
  if (!can(g)[m]) throw new Error('You cannot do that now.'); const h = g.hands[g.at], d = () => g.shoe.pop();
  if (m === 'stand') h.done = true; if (m === 'hit') { h.cards.push(d()); if (total(h.cards).n >= 21) h.done = true; } if (m === 'double') { g.chips -= h.bet; h.bet *= 2; h.cards.push(d()); h.done = h.doubled = true; }
  if (m === 'split') { g.chips -= h.bet; const aces = value(h.cards[0]) === 1; g.hands = h.cards.map((c) => { const n = { cards: [c, d()], bet: h.bet, split: true, aces, done: false }; n.done = aces || total(n.cards).n === 21; return n; }); }
  while (g.at < g.hands.length && g.hands[g.at].done) g.at++; if (g.at >= g.hands.length) finish(g); return g;
}
function finish(g) {
  g.stage = 'done'; const nat = g.hands.length === 1 && natural(g.hands[0]), dn = g.dealer.length === 2 && total(g.dealer).n === 21; if (!nat && !dn && g.hands.some((h) => total(h.cards).n <= 21)) while (total(g.dealer).n < 17) g.dealer.push(g.shoe.pop()); const D = total(g.dealer).n;
  for (const h of g.hands) { const n = total(h.cards).n; const [r, pay] = n > 21 ? ['bust', 0] : natural(h) && !dn ? ['blackjack', 2.5] : dn && !natural(h) ? ['lose', 0] : D > 21 || n > D ? ['win', 2] : n === D ? ['push', 1] : ['lose', 0]; h.result = r; const back = Math.floor(h.bet * pay); g.chips += back; g.win += back - h.bet; }
}
// Basic strategy: the move that loses least in the long run.
export function advice(h, up, c) {
  const { n, soft } = total(h.cards), d = value(up) === 1 ? 11 : value(up), v = value(h.cards[0]), inn = (a, b) => d >= a && d <= b;
  if (c.split) { if (v === 1 || v === 8) return 'split'; if (v === 9 && inn(2, 9) && d !== 7) return 'split'; if (v === 7 && inn(2, 7)) return 'split'; if (v === 6 && inn(3, 6)) return 'split'; if ((v === 2 || v === 3) && inn(4, 7)) return 'split'; }
  if (soft) { if (c.double && ((n >= 13 && n <= 14 && inn(5, 6)) || (n >= 15 && n <= 16 && inn(4, 6)) || (n === 17 && inn(3, 6)) || (n === 18 && inn(3, 6)))) return 'double'; return n >= 19 || (n === 18 && d <= 8) ? 'stand' : 'hit'; }
  if (c.double && ((n === 9 && inn(3, 6)) || (n === 10 && d <= 9) || (n === 11 && d <= 10))) return 'double'; if (n >= 17) return 'stand'; if (n >= 13) return d <= 6 ? 'stand' : 'hit'; if (n === 12) return inn(4, 6) ? 'stand' : 'hit'; return 'hit';
}
