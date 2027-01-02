/* ============================================================================
11. IA DES BOTS
   ============================================================================ */
function getBotTraits(bot) {
  const base = (typeof DEFAULT_BOT_TRAITS !== 'undefined')
    ? DEFAULT_BOT_TRAITS
    : { bidOffset: 0, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'balanced', pace: 1.0 };
  return { ...base, ...(bot && bot.traits ? bot.traits : {}) };
}

function evaluateHandForTrump(hand, suit, extraCard = null, bot = null) {
  const cards = extraCard ? [...hand, extraCard] : hand, trumps = cards.filter(c => c.suit === suit);
  let score = trumps.reduce((acc, c) => acc + ({ V: 34, '9': 22, A: 12, '10': 9, R: 6, D: 6 }[c.rank] || 4), 0);
  if (trumps.some(c => c.rank === 'R') && trumps.some(c => c.rank === 'D')) score += 12;
  if (trumps.length >= 3) score += (trumps.length - 2) * 8;
  score += cards.filter(c => c.suit !== suit && c.rank === 'A').length * 10;
  const traits = getBotTraits(bot);
  if (traits.favSuit && traits.favSuit === suit) score += 6;
  return score;
}

function botDoBid() {
  const seat = game.currentTurn, bot = game.players[seat].bot, hand = game.hands[seat];
  const traits = getBotTraits(bot);
  const offset = Math.max(-8, Math.min(8, Number(traits.bidOffset) || 0));
  if (game.phase === 'bidding1') {
    const val = evaluateHandForTrump(hand, game.retourne.suit, game.retourne, bot) + (bot.level === 1 ? (Math.random() * 24 - 12) : 0);
    const threshold = (bot.level === 3 ? 52 : (bot.level === 2 ? 54 : 50)) + offset;
    handleBid(seat, val >= threshold ? 'take' : 'pass', game.retourne.suit);
  } else {
    let bestSuit = null, bestVal = -1;
    for (const s of SUITS) {
      if (s === game.retourne.suit) continue;
      const val = evaluateHandForTrump(hand, s, null, bot) + (bot.level === 1 ? (Math.random() * 22 - 11) : 0);
      if (val > bestVal) { bestVal = val; bestSuit = s; }
    }
    const threshold = (bot.level === 3 ? 54 : (bot.level === 2 ? 56 : 53)) + offset;
    handleBid(seat, bestSuit && bestVal >= threshold ? 'take' : 'pass', bestSuit);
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
  const traits = getBotTraits(bot);
  const playable = getPlayableCards(hand, game.trick, game.trumpSuit, seat);
  if (playable.length === 1) { playCard(seat, playable[0].id); return; }
  // Hiérarchie stricte : un joueur Détente (niveau 1) garde une marge d'erreur plus élevée
  if (bot.level === 1 && Math.random() < 0.30) { playCard(seat, playable[Math.floor(Math.random() * playable.length)].id); return; }

  const trump = game.trumpSuit, myTeam = seat % 2, takerTeam = game.taker % 2;
  let chosen = playable[0];

  if (game.trick.length === 0) {
    const trumps = playable.filter(c => c.suit === trump);
    const nonTrumps = playable.filter(c => c.suit !== trump);
    const masters = nonTrumps.filter(c => isMasterCard(c));

    // 'aces' : tire ses As hors atout rapidement avant même de chasser l'atout
    if (traits.leadStyle === 'aces' && masters.length > 0) {
      const masterAces = masters.filter(c => c.rank === 'A');
      if (masterAces.length > 0) {
        playCard(seat, masterAces[0].id);
        return;
      }
    }

    // Gestion de la chasse à l'atout selon trumpStyle (quand l'équipe attaque)
    if (myTeam === takerTeam && trumps.length > 0 && (bot.level < 3 || countRemainingTrumpsOutside(seat) > 0)) {
      const sortedTrumps = [...trumps].sort((a, b) => getCardStrength(b, trump) - getCardStrength(a, trump));
      const topIsMaster = isMasterCard(sortedTrumps[0]);
      let shouldLeadTrump = false;
      if (traits.trumpStyle === 'hunter') {
        shouldLeadTrump = topIsMaster || trumps.length >= 1;
      } else if (traits.trumpStyle === 'saver') {
        shouldLeadTrump = (bot.level === 3 && topIsMaster && trumps.length >= 2) || (topIsMaster && trumps.length >= 3);
      } else {
        shouldLeadTrump = topIsMaster || trumps.length >= 2;
      }
      if (traits.leadStyle === 'bold' && !shouldLeadTrump && trumps.length >= 2) shouldLeadTrump = true;
      if (shouldLeadTrump) { playCard(seat, sortedTrumps[0].id); return; }
    }

    // Cartes maîtresses hors atout
    if (masters.length > 0) {
      playCard(seat, masters.sort((a, b) => getCardPoints(b, trump) - getCardPoints(a, trump))[0].id);
      return;
    }

    if (nonTrumps.length > 0) {
      const safe = nonTrumps.filter(c => c.rank !== '10');
      const avoid10 = (bot.level === 3 || traits.leadStyle === 'protect10') && safe.length > 0;
      const pool = avoid10 ? safe : nonTrumps;
      if (traits.leadStyle === 'bold' && bot.level >= 2 && nonTrumps.some(c => c.rank === 'R' || c.rank === 'A')) {
        chosen = [...pool].sort((a, b) => getCardPoints(b, trump) - getCardPoints(a, trump))[0];
      } else {
        chosen = [...pool].sort((a, b) => getCardPoints(a, trump) - getCardPoints(b, trump))[0];
      }
    } else {
      chosen = [...trumps].sort((a, b) => getCardStrength(a, trump) - getCardStrength(b, trump))[0];
    }
  } else {
    const curWin = getTrickWinnerEntry(game.trick, trump);
    if ((curWin.seat % 2) === myTeam) {
      const nonTrumps = playable.filter(c => c.suit !== trump);
      if (nonTrumps.length > 0 && (bot.level >= 2 || Math.random() > 0.4)) {
        let shouldLoad = game.trick.length === 3 || isMasterCard(curWin.card);
        if (traits.teamPlay === 'generous') {
          shouldLoad = game.trick.length >= 2 || isMasterCard(curWin.card) || curWin.card.suit === trump;
        } else if (traits.teamPlay === 'selfish') {
          shouldLoad = game.trick.length === 3 && bot.level >= 3;
        }
        chosen = [...nonTrumps].sort((a, b) =>
          shouldLoad
            ? getCardPoints(b, trump) - getCardPoints(a, trump)
            : getCardPoints(a, trump) - getCardPoints(b, trump)
        )[0];
      } else {
        chosen = [...playable].sort((a, b) => getCardPoints(a, trump) - getCardPoints(b, trump))[0];
      }
    } else {
      const winners = playable.filter(c => getTrickWinnerEntry([...game.trick, { seat, card: c }], trump).seat === seat);
      if (winners.length > 0) {
        if (traits.leadStyle === 'bold' && game.trick.length >= 2) {
          chosen = [...winners].sort((a, b) => getCardPoints(b, trump) - getCardPoints(a, trump) || getCardStrength(b, trump) - getCardStrength(a, trump))[0];
        } else {
          chosen = [...winners].sort((a, b) =>
            game.trick.length === 3
              ? getCardPoints(b, trump) - getCardPoints(a, trump)
              : getCardStrength(a, trump) - getCardStrength(b, trump)
          )[0];
        }
      } else {
        const safeDiscard = (traits.leadStyle === 'protect10' || bot.level === 3)
          ? playable.filter(c => c.rank !== '10' || isMasterCard(c))
          : playable;
        const pool = safeDiscard.length > 0 ? safeDiscard : playable;
        chosen = [...pool].sort((a, b) => getCardPoints(a, trump) - getCardPoints(b, trump) || getCardStrength(a, trump) - getCardStrength(b, trump))[0];
      }
    }
  }
  playCard(seat, chosen.id);
}
