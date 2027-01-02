/* ============================================================================
10. MOTEUR DE BELOTE CLASSIQUE FRANÇAISE
   ============================================================================ */
let sessionId = 0, activeTimers = [], game = null;
function schedule(fn, ms) { const sid = sessionId; const t = setTimeout(() => { if (sid === sessionId) fn(); }, ms); activeTimers.push(t); return t; }
function clearAllTimers() { sessionId++; activeTimers.forEach(t => clearTimeout(t)); activeTimers = []; }

function startNewGame({ mode, tableId, tableName, bet, reward, targetScore, bots }) {
  clearAllTimers();
  game = {
    mode, tableId, tableName, bet, reward, targetScore,
    players: [
      { seat: 0, isHuman: true, name: 'Vous', bot: null },
      { seat: 1, isHuman: false, name: bots[0].name, bot: bots[0] },
      { seat: 2, isHuman: false, name: bots[1].name, bot: bots[1] },
      { seat: 3, isHuman: false, name: bots[2].name, bot: bots[2] }
    ],
    scores: [0, 0], dealer: Math.floor(Math.random() * 4), phase: 'init', deck: [], hands: [[], [], [], []],
    retourne: null, trumpSuit: null, taker: null, currentTurn: 0, bidPasses: 0, trick: [], lastTrick: null,
    tricksWon: [0, 0], trickPoints: [0, 0], playedCards: new Set(), beloteOwner: null, beloteStage: 0, beloteTeam: null,
    selectedCardId: null, busy: false
  };
  switchTab('screen-game');
  renderSeatsStatic();
  startNewDeal();
}

function resumeSavedGame() {
  const sg = appData.savedGame;
  if (!sg) return;
  clearAllTimers();
  const bots = sg.botIds.map(id => getBotById(id));
  game = {
    mode: sg.mode, tableId: sg.tableId, tableName: sg.tableName, bet: sg.bet, reward: sg.reward, targetScore: sg.targetScore,
    players: [
      { seat: 0, isHuman: true, name: 'Vous', bot: null },
      { seat: 1, isHuman: false, name: bots[0].name, bot: bots[0] },
      { seat: 2, isHuman: false, name: bots[1].name, bot: bots[1] },
      { seat: 3, isHuman: false, name: bots[2].name, bot: bots[2] }
    ],
    scores: [...sg.scores], dealer: sg.dealer, phase: sg.phase, deck: sg.deck, hands: sg.hands, retourne: sg.retourne,
    trumpSuit: sg.trumpSuit, taker: sg.taker, currentTurn: sg.currentTurn, bidPasses: sg.bidPasses, trick: sg.trick, lastTrick: sg.lastTrick,
    tricksWon: [...sg.tricksWon], trickPoints: [...sg.trickPoints], playedCards: new Set(sg.playedCards || []),
    beloteOwner: sg.beloteOwner, beloteStage: sg.beloteStage, beloteTeam: sg.beloteTeam, selectedCardId: null, busy: false,
    banterCountThisDeal: 0, banterUsedThisTrick: false
  };
  switchTab('screen-game');
  renderSeatsStatic();
  renderGameUI();
  if (game.phase === 'bidding1' || game.phase === 'bidding2') proceedBiddingTurn();
  else if (game.phase === 'playing') proceedPlayTurn();
  else startNewDeal();
}

function createDeck() {
  const deck = [];
  for (const suit of SUITS) for (const rank of RANKS) deck.push({ id: `${rank}_${suit}`, suit, rank });
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck;
}

function startNewDeal() {
  game.deck = createDeck(); game.hands = [[], [], [], []]; game.trumpSuit = null; game.taker = null;
  game.trick = []; game.lastTrick = null; game.tricksWon = [0, 0]; game.trickPoints = [0, 0];
  game.playedCards = new Set(); game.beloteOwner = null; game.beloteStage = 0; game.beloteTeam = null;
  game.selectedCardId = null; game.bidPasses = 0; game.busy = false;
  game.banterCountThisDeal = 0; game.banterUsedThisTrick = false;
  for (let i = 0; i < 4; i++) game.hands[(game.dealer + 1 + i) % 4].push(...game.deck.splice(0, 3));
  for (let i = 0; i < 4; i++) game.hands[(game.dealer + 1 + i) % 4].push(...game.deck.splice(0, 2));
  game.retourne = game.deck.shift();
  game.phase = 'bidding1';
  game.currentTurn = (game.dealer + 1) % 4;
  sortHand(0, null); clearBubbles(); renderGameUI(); saveAppData(false); playSound('card');
  proceedBiddingTurn();
}

function getCardStrength(card, trumpSuit) { return (trumpSuit && card.suit === trumpSuit) ? TRUMP_ORDER.indexOf(card.rank) : NON_TRUMP_ORDER.indexOf(card.rank); }
function getCardPoints(card, trumpSuit) { return (trumpSuit && card.suit === trumpSuit) ? TRUMP_POINTS[card.rank] : NON_TRUMP_POINTS[card.rank]; }
function sortHand(seat, trumpSuit) {
  game.hands[seat].sort((a, b) => (SUITS.indexOf(a.suit) - SUITS.indexOf(b.suit)) || (getCardStrength(b, trumpSuit) - getCardStrength(a, trumpSuit)));
}

function handleBid(seat, action, suit = null) {
  if (seat !== game.currentTurn) return;
  if (action === 'take') {
    game.trumpSuit = suit; game.taker = seat; playSound('bid');
    showBubble(seat, `Je prends ${SUIT_SYMBOLS[suit]} !`);
    document.getElementById('bidding-controls').classList.add('hidden');
    setStatus(`${game.players[seat].name} prend à ${SUIT_NAMES[suit]} ${SUIT_SYMBOLS[suit]}`);
    schedule(() => finishDealingAfterBid(), 850);
  } else {
    showBubble(seat, 'Je passe'); game.bidPasses++;
    if (game.bidPasses === 4 && game.phase === 'bidding1') {
      game.phase = 'bidding2'; game.bidPasses = 0; game.currentTurn = (game.dealer + 1) % 4;
      schedule(() => { clearBubbles(); proceedBiddingTurn(); }, 600);
    } else if (game.bidPasses === 4 && game.phase === 'bidding2') {
      setStatus('Personne n’a pris — Nouvelle donne...'); document.getElementById('bidding-controls').classList.add('hidden');
      schedule(() => { game.dealer = (game.dealer + 1) % 4; startNewDeal(); }, 1100);
    } else { game.currentTurn = (game.currentTurn + 1) % 4; proceedBiddingTurn(); }
  }
}

function proceedBiddingTurn() {
  renderGameUI();
  const p = game.players[game.currentTurn];
  if (p.isHuman) { setStatus(game.phase === 'bidding1' ? 'À vous de parler (Tour 1)' : 'À vous de parler (Tour 2)'); renderBiddingControls(); }
  else {
    document.getElementById('bidding-controls').classList.add('hidden');
    setStatus(`${p.name} réfléchit...`);
    const pace = (p.bot && p.bot.traits && typeof p.bot.traits.pace === 'number') ? p.bot.traits.pace : 1;
    schedule(() => botDoBid(), Math.round(SPEED_MS[appData.settings.speed] * pace));
  }
}

function finishDealingAfterBid() {
  clearBubbles(); game.hands[game.taker].push(game.retourne);
  for (let i = 0; i < 4; i++) {
    const seat = (game.dealer + 1 + i) % 4;
    game.hands[seat].push(...game.deck.splice(0, seat === game.taker ? 2 : 3));
    sortHand(seat, game.trumpSuit);
  }
  for (let s = 0; s < 4; s++) {
    if (game.hands[s].some(c => c.suit === game.trumpSuit && c.rank === 'R') && game.hands[s].some(c => c.suit === game.trumpSuit && c.rank === 'D')) {
      game.beloteOwner = s; game.beloteTeam = s % 2; break;
    }
  }
  game.phase = 'playing'; game.currentTurn = (game.dealer + 1) % 4;
  playSound('card'); saveAppData(false); renderGameUI(); proceedPlayTurn();
}

function getTrickWinnerEntry(trick, trumpSuit) {
  if (!trick || trick.length === 0) return null;
  const leadSuit = trick[0].card.suit;
  let winner = trick[0];
  for (let i = 1; i < trick.length; i++) {
    const cur = trick[i], wT = winner.card.suit === trumpSuit, cT = cur.card.suit === trumpSuit;
    if (cT && !wT) winner = cur;
    else if (cT && wT && getCardStrength(cur.card, trumpSuit) > getCardStrength(winner.card, trumpSuit)) winner = cur;
    else if (!cT && !wT && cur.card.suit === leadSuit && getCardStrength(cur.card, trumpSuit) > getCardStrength(winner.card, trumpSuit)) winner = cur;
  }
  return winner;
}

function getPlayableCards(hand, trick, trumpSuit, seat) {
  if (trick.length === 0) return hand;
  const leadSuit = trick[0].card.suit, sameSuit = hand.filter(c => c.suit === leadSuit);
  if (sameSuit.length > 0) {
    if (leadSuit === trumpSuit) {
      const maxStr = Math.max(...trick.filter(t => t.card.suit === trumpSuit).map(t => getCardStrength(t.card, trumpSuit)));
      const higher = sameSuit.filter(c => getCardStrength(c, trumpSuit) > maxStr);
      return higher.length > 0 ? higher : sameSuit;
    }
    return sameSuit;
  }
  if ((getTrickWinnerEntry(trick, trumpSuit).seat % 2) === (seat % 2)) return hand;
  const trumpsInHand = hand.filter(c => c.suit === trumpSuit);
  if (trumpsInHand.length > 0) {
    const trumpsInTrick = trick.filter(t => t.card.suit === trumpSuit);
    if (trumpsInTrick.length > 0) {
      const maxStr = Math.max(...trumpsInTrick.map(t => getCardStrength(t.card, trumpSuit)));
      const over = trumpsInHand.filter(c => getCardStrength(c, trumpSuit) > maxStr);
      return over.length > 0 ? over : trumpsInHand;
    }
    return trumpsInHand;
  }
  return hand;
}

function proceedPlayTurn() {
  renderGameUI();
  const p = game.players[game.currentTurn];
  if (p.isHuman) { setStatus('À vous de jouer'); updateHandHint(); }
  else {
    setStatus(`Tour de ${p.name}...`);
    const pace = (p.bot && p.bot.traits && typeof p.bot.traits.pace === 'number') ? p.bot.traits.pace : 1;
    schedule(() => botPlayCard(), Math.round(SPEED_MS[appData.settings.speed] * pace));
  }
}

function playCard(seat, cardId) {
  if (game.phase !== 'playing' || seat !== game.currentTurn || game.busy) return;
  const hand = game.hands[seat], idx = hand.findIndex(c => c.id === cardId);
  if (idx === -1 || !getPlayableCards(hand, game.trick, game.trumpSuit, seat).some(c => c.id === cardId)) return;
  const [card] = hand.splice(idx, 1);
  game.trick.push({ seat, card }); game.playedCards.add(card.id); game.selectedCardId = null; playSound('card');
  if (seat === game.beloteOwner && card.suit === game.trumpSuit && (card.rank === 'R' || card.rank === 'D')) {
    if (game.beloteStage === 0) { game.beloteStage = 1; showBubble(seat, 'Belote !'); playSound('belote'); }
    else if (game.beloteStage === 1) { game.beloteStage = 2; showBubble(seat, 'Rebelote ! (+20)'); playSound('belote'); }
  }
  renderGameUI();
  if (game.trick.length === 4) {
    game.busy = true;
    const winSeat = getTrickWinnerEntry(game.trick, game.trumpSuit).seat, winTeam = winSeat % 2;
    const pts = game.trick.reduce((sum, t) => sum + getCardPoints(t.card, game.trumpSuit), 0);
    setStatus(`Pli remporté par ${game.players[winSeat].name} (+${pts} pts)`);
    if (typeof triggerTrickBanter === 'function') triggerTrickBanter(game.trick, winSeat, pts);
    schedule(() => {
      game.lastTrick = [...game.trick]; game.tricksWon[winTeam]++; game.trickPoints[winTeam] += pts; playSound('trick');
      if (game.hands[0].length === 0) { game.trickPoints[winTeam] += 10; game.trick = []; game.busy = false; game.banterUsedThisTrick = false; endDeal(); }
      else { game.trick = []; game.currentTurn = winSeat; game.busy = false; game.banterUsedThisTrick = false; clearBubbles(true); proceedPlayTurn(); }
    }, Math.max(900, SPEED_MS[appData.settings.speed]));
  } else { game.currentTurn = (game.currentTurn + 1) % 4; proceedPlayTurn(); }
}

function endDeal() {
  game.phase = 'dealEnd';
  const takerTeam = game.taker % 2, defTeam = 1 - takerTeam;
  const beloteUs = (game.beloteStage === 2 && game.beloteTeam === 0) ? 20 : 0;
  const beloteThem = (game.beloteStage === 2 && game.beloteTeam === 1) ? 20 : 0;
  let dealScore = [0, 0], title = '', subtitle = '', isCapot = false, isChute = false;
  if (game.tricksWon[0] === 8 || game.tricksWon[1] === 8) {
    isCapot = true; const capotTeam = game.tricksWon[0] === 8 ? 0 : 1;
    dealScore[capotTeam] = 252 + (capotTeam === 0 ? beloteUs : beloteThem);
    dealScore[1 - capotTeam] = (1 - capotTeam === 0 ? beloteUs : beloteThem);
    title = capotTeam === 0 ? 'Capot pour Nous ! 🎉' : 'Capot pour Eux !'; subtitle = 'Les 8 plis remportés (252 points)';
    if (typeof triggerEndDealBanter === 'function') triggerEndDealBanter('capot', capotTeam);
  } else if ((game.trickPoints[takerTeam] + (takerTeam === 0 ? beloteUs : beloteThem)) > (game.trickPoints[defTeam] + (defTeam === 0 ? beloteUs : beloteThem))) {
    dealScore = [game.trickPoints[0] + beloteUs, game.trickPoints[1] + beloteThem];
    title = takerTeam === 0 ? 'Contrat réussi ! 👏' : 'Ils réussissent leur contrat';
    subtitle = `${game.players[game.taker].name} avait pris à ${SUIT_NAMES[game.trumpSuit]} ${SUIT_SYMBOLS[game.trumpSuit]}`;
  } else {
    isChute = true; dealScore[defTeam] = 162 + (defTeam === 0 ? beloteUs : beloteThem); dealScore[takerTeam] = (takerTeam === 0 ? beloteUs : beloteThem);
    title = takerTeam === 0 ? 'Dedans ! (Chute) 😬' : 'Ils sont dedans ! 🎉'; subtitle = '162 points pour la défense';
    if (typeof triggerEndDealBanter === 'function') triggerEndDealBanter('chute', defTeam);
  }
  game.scores[0] += dealScore[0]; game.scores[1] += dealScore[1];
  appData.stats.dealsPlayed++;
  if (game.taker === 0) { appData.stats.bidsTaken++; if (!isChute) appData.stats.bidsWon++; }
  if (isChute && takerTeam === 1) appData.stats.chutesInflicted++;
  if (beloteUs > 0 && game.beloteOwner === 0) appData.stats.belotes++;
  if (isCapot && game.tricksWon[0] === 8) appData.stats.capots++;
  renderGameUI();
  const gameOver = (game.scores[0] >= game.targetScore || game.scores[1] >= game.targetScore) && game.scores[0] !== game.scores[1];
  if (gameOver) {
    game.phase = 'gameEnd'; appData.savedGame = null;
    const weWon = game.scores[0] > game.scores[1];
    recordGameEndStats(weWon);
    if (game.mode === 'cash' && weWon) { appData.bankroll += game.reward; appData.stats.totalWonChips += game.reward; if (game.reward > appData.stats.biggestWin) appData.stats.biggestWin = game.reward; }
    else if (game.mode === 'tournament') resolveTournamentAfterHumanMatch(weWon, game.scores[0], game.scores[1]);
    saveAppData(false); showGameOverModal(weWon, title, dealScore);
  } else { saveAppData(false); showDealSummaryModal(title, subtitle, dealScore, beloteUs, beloteThem); }
}

function recordGameEndStats(weWon) {
  const s = appData.stats; s.gamesPlayed++;
  if (weWon) { s.gamesWon++; s.currentStreak++; if (s.currentStreak > s.bestStreak) s.bestStreak = s.currentStreak; }
  else { s.gamesLost++; s.currentStreak = 0; }
  const pid = game.players[2].bot.id;
  if (!s.partnerStats[pid]) s.partnerStats[pid] = { played: 0, won: 0 };
  s.partnerStats[pid].played++; if (weWon) s.partnerStats[pid].won++;
}
