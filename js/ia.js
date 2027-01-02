/* ============================================================================
11. IA DES BOTS
   ============================================================================ */
function evaluateHandForTrump(hand, suit, extraCard = null) {
  const cards = extraCard ? [...hand, extraCard] : hand, trumps = cards.filter(c => c.suit === suit);
  let score = trumps.reduce((acc, c) => acc + ({ V: 34, '9': 22, A: 12, '10': 9, R: 6, D: 6 }[c.rank] || 4), 0);
  if (trumps.some(c => c.rank === 'R') && trumps.some(c => c.rank === 'D')) score += 12;
  if (trumps.length >= 3) score += (trumps.length - 2) * 8;
  return score + cards.filter(c => c.suit !== suit && c.rank === 'A').length * 10;
}

function botDoBid() {
  const seat = game.currentTurn, bot = game.players[seat].bot, hand = game.hands[seat];
  if (game.phase === 'bidding1') {
    let val = evaluateHandForTrump(hand, game.retourne.suit, game.retourne) + (bot.level === 1 ? (Math.random() * 24 - 12) : 0);
    handleBid(seat, val >= (bot.level === 3 ? 52 : (bot.level === 2 ? 54 : 50)) ? 'take' : 'pass', game.retourne.suit);
  } else {
    let bestSuit = null, bestVal = -1;
    for (const s of SUITS) {
      if (s === game.retourne.suit) continue;
      const val = evaluateHandForTrump(hand, s, null) + (bot.level === 1 ? (Math.random() * 22 - 11) : 0);
      if (val > bestVal) { bestVal = val; bestSuit = s; }
    }
    handleBid(seat, bestSuit && bestVal >= (bot.level === 3 ? 54 : (bot.level === 2 ? 56 : 53)) ? 'take' : 'pass', bestSuit);
  }
}

function countRemainingTrumpsOutside(seat) {
  const trump = game.trumpSuit, inHand = game.hands[seat].filter(c => c.suit === trump).length;
  return 8 - inHand - RANKS.filter(r => game.playedCards.has(`${r}_${trump}`)).length;
}

function isMasterCard(card) {
  const order = card.suit === game.trumpSuit ? TRUMP_ORDER : NON_TRUMP_ORDER, idx = order.indexOf(card.rank);
  for (let i = idx + 1; i < order.length; i++) if (!game.playedCards.has(`${order[i]}_${card.suit}`)) return false;
  return true;
}

function botPlayCard() {
  const seat = game.currentTurn, bot = game.players[seat].bot, hand = game.hands[seat];
  const playable = getPlayableCards(hand, game.trick, game.trumpSuit, seat);
  if (playable.length === 1) { playCard(seat, playable[0].id); return; }
  if (bot.level === 1 && Math.random() < 0.30) { playCard(seat, playable[Math.floor(Math.random() * playable.length)].id); return; }
  const trump = game.trumpSuit, myTeam = seat % 2, takerTeam = game.taker % 2;
  let chosen = playable[0];
  if (game.trick.length === 0) {
    const trumps = playable.filter(c => c.suit === trump), nonTrumps = playable.filter(c => c.suit !== trump);
    if (myTeam === takerTeam && trumps.length > 0 && (bot.level < 3 || countRemainingTrumpsOutside(seat) > 0)) {
      const sorted = [...trumps].sort((a, b) => getCardStrength(b, trump) - getCardStrength(a, trump));
      if (isMasterCard(sorted[0]) || trumps.length >= 2) { playCard(seat, sorted[0].id); return; }
    }
    const masters = nonTrumps.filter(c => isMasterCard(c));
    if (masters.length > 0) { playCard(seat, masters.sort((a, b) => getCardPoints(b, trump) - getCardPoints(a, trump))[0].id); return; }
    if (nonTrumps.length > 0) {
      const safe = nonTrumps.filter(c => c.rank !== '10');
      chosen = ((bot.level === 3 && safe.length > 0) ? safe : nonTrumps).sort((a, b) => getCardPoints(a, trump) - getCardPoints(b, trump))[0];
    } else chosen = trumps.sort((a, b) => getCardStrength(a, trump) - getCardStrength(b, trump))[0];
  } else {
    const curWin = getTrickWinnerEntry(game.trick, trump);
    if ((curWin.seat % 2) === myTeam) {
      const nonTrumps = playable.filter(c => c.suit !== trump);
      chosen = nonTrumps.length > 0 && (bot.level >= 2 || Math.random() > 0.4)
        ? [...nonTrumps].sort((a, b) => (game.trick.length === 3 || isMasterCard(curWin.card) ? getCardPoints(b, trump) - getCardPoints(a, trump) : getCardPoints(a, trump) - getCardPoints(b, trump)))[0]
        : [...playable].sort((a, b) => getCardPoints(a, trump) - getCardPoints(b, trump))[0];
    } else {
      const winners = playable.filter(c => getTrickWinnerEntry([...game.trick, { seat, card: c }], trump).seat === seat);
      chosen = winners.length > 0
        ? winners.sort((a, b) => game.trick.length === 3 ? getCardPoints(b, trump) - getCardPoints(a, trump) : getCardStrength(a, trump) - getCardStrength(b, trump))[0]
        : [...playable].sort((a, b) => getCardPoints(a, trump) - getCardPoints(b, trump) || getCardStrength(a, trump) - getCardStrength(b, trump))[0];
    }
  }
  playCard(seat, chosen.id);
}
