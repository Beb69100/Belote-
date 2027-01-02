/* ============================================================================
2. STOCKAGE LOCAL & SAUVEGARDE UNIFIÉE (LOCAL + PARTAGE GOOGLE DRIVE)
   ============================================================================ */
const STORAGE_KEY = 'belote_du_club_v2';

const DEFAULT_DATA = {
  bankroll: 1500,
  settings: { speed: 'normal', confirmPlay: true, sound: true, banter: true, targetScore: 501 },
  selectedPartnerId: 'random',
  friends: [],
  stats: {
    gamesPlayed: 0, gamesWon: 0, gamesLost: 0, dealsPlayed: 0,
    bidsTaken: 0, bidsWon: 0, chutesInflicted: 0, belotes: 0, capots: 0,
    tournamentsPlayed: 0, tournamentPodiums: 0, tournamentTrophies: 0,
    totalWonChips: 0, biggestWin: 0, currentStreak: 0, bestStreak: 0,
    partnerStats: {}
  },
  savedGame: null,
  activeTournament: null,
  lastSeenVersion: null
};

let hasExistingStorage = false;
let appData = loadAppData();

function loadAppData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      hasExistingStorage = false;
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
    hasExistingStorage = true;
    const parsed = JSON.parse(raw);
    return {
      bankroll: typeof parsed.bankroll === 'number' ? parsed.bankroll : 1500,
      settings: { ...DEFAULT_DATA.settings, ...(parsed.settings || {}) },
      selectedPartnerId: parsed.selectedPartnerId || 'random',
      friends: Array.isArray(parsed.friends) ? parsed.friends : [],
      stats: {
        ...DEFAULT_DATA.stats,
        ...(parsed.stats || {}),
        partnerStats: (parsed.stats && parsed.stats.partnerStats) ? parsed.stats.partnerStats : {}
      },
      savedGame: parsed.savedGame || null,
      activeTournament: parsed.activeTournament || null,
      lastSeenVersion: typeof parsed.lastSeenVersion === 'string' ? parsed.lastSeenVersion : null
    };
  } catch (e) {
    hasExistingStorage = false;
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
}

function serializeGameForSave() {
  if (!game || game.phase === 'gameEnd') return null;
  return {
    mode: game.mode, tableId: game.tableId, tableName: game.tableName,
    bet: game.bet, reward: game.reward, targetScore: game.targetScore,
    botIds: [game.players[1].bot.id, game.players[2].bot.id, game.players[3].bot.id],
    scores: [...game.scores], dealer: game.dealer, phase: game.phase,
    deck: game.deck, hands: game.hands, retourne: game.retourne,
    trumpSuit: game.trumpSuit, taker: game.taker, currentTurn: game.currentTurn,
    bidPasses: game.bidPasses, trick: game.trick, lastTrick: game.lastTrick,
    tricksWon: [...game.tricksWon], trickPoints: [...game.trickPoints],
    playedCards: Array.from(game.playedCards),
    beloteOwner: game.beloteOwner, beloteStage: game.beloteStage, beloteTeam: game.beloteTeam
  };
}

function saveAppData(showToastMsg = false) {
  try {
    if (game && game.phase !== 'gameEnd') appData.savedGame = serializeGameForSave();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
    updateHeaderBankroll();
    if (showToastMsg) {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      showToast(`Sauvegardé à ${hh}:${mm}`);
    }
    return true;
  } catch (e) {
    if (showToastMsg) showToast('Erreur de sauvegarde locale');
    return false;
  }
}

// Bouton unique : sauvegarde locale + partage direct vers Google Drive
async function saveAndShareToDrive() {
  saveAppData(false);
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  const payload = {
    app: 'La Belote du Club',
    exportedAt: now.toISOString(),
    data: appData
  };
  const filename = 'belote-du-club-sauvegarde.json';
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const file = new File([blob], filename, { type: 'application/json' });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title: 'Sauvegarde La Belote du Club',
        text: 'Enregistrer dans Google Drive',
        files: [file]
      });
      showToast(`Sauvegardé (${hh}:${mm}) et partagé`);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') {
        showToast(`Sauvegardé sur l'appareil (${hh}:${mm})`);
        return;
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Sauvegardé (${hh}:${mm}) — fichier prêt pour Drive`);
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast-box');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

function formatChips(n) { return Number(n || 0).toLocaleString('fr-FR'); }
function updateHeaderBankroll() {
  const el = document.getElementById('header-bankroll');
  if (el) el.textContent = formatChips(appData.bankroll);
}

function triggerImportFile() { document.getElementById('import-file-input').click(); }

function handleImportFile(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const source = (parsed && parsed.data && typeof parsed.data.bankroll === 'number') ? parsed.data : parsed;
      if (typeof source.bankroll !== 'number' || !source.stats) {
        showToast('Fichier de sauvegarde invalide');
        return;
      }
      clearAllTimers();
      game = null;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(source));
      appData = loadAppData();
      updateHeaderBankroll();
      closeModal();
      switchTab('screen-play');
      showToast('Sauvegarde restaurée avec succès');
    } catch (e) {
      showToast('Impossible de lire ce fichier');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

/* ============================================================================
3. HELPERS JOUEURS & AUDIO
   ============================================================================ */
function getBotById(id) { return BOTS_POOL.find(b => b.id === id) || BOTS_POOL[0]; }
function isFriend(botId) { return appData.friends.includes(botId); }
function toggleFriend(botId) {
  if (isFriend(botId)) appData.friends = appData.friends.filter(id => id !== botId);
  else appData.friends.push(botId);
  saveAppData(false);
}
function renderStars(level) { return '★'.repeat(level) + '☆'.repeat(3 - level); }

let audioCtx = null;
function playSound(type) {
  if (!appData.settings.sound) return;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    if (type === 'card') {
      osc.type = 'triangle'; osc.frequency.setValueAtTime(240, now); osc.frequency.exponentialRampToValueAtTime(95, now + 0.055);
      gain.gain.setValueAtTime(0.09, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now); osc.stop(now + 0.065);
    } else if (type === 'trick') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(420, now); osc.frequency.exponentialRampToValueAtTime(600, now + 0.12);
      gain.gain.setValueAtTime(0.07, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now); osc.stop(now + 0.15);
    } else if (type === 'bid') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.06, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now); osc.stop(now + 0.12);
    } else if (type === 'belote') {
      osc.type = 'triangle'; osc.frequency.setValueAtTime(587, now); osc.frequency.setValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.09, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now); osc.stop(now + 0.27);
    }
  } catch (e) {}
}

/* ============================================================================
4. NAVIGATION ENTRE ONGLETS (5 ONGLETS + TABLE DE JEU)
   ============================================================================ */
let currentTab = 'screen-play';
let currentPlayerFilter = 'all';

function switchTab(screenId) {
  currentTab = screenId;
  ['screen-play', 'screen-tournaments', 'screen-players', 'screen-stats', 'screen-settings', 'screen-game'].forEach(id => {
    const el = document.getElementById(id);
    if (id === screenId) { el.classList.remove('hidden'); el.classList.add('flex'); }
    else { el.classList.add('hidden'); el.classList.remove('flex'); }
  });
  const nav = document.getElementById('bottom-nav');
  if (screenId === 'screen-game') {
    nav.classList.add('hidden');
  } else {
    nav.classList.remove('hidden');
    ['nav-play', 'nav-tournaments', 'nav-players', 'nav-stats', 'nav-settings'].forEach(n => document.getElementById(n).classList.remove('active'));
    const map = {
      'screen-play': 'nav-play',
      'screen-tournaments': 'nav-tournaments',
      'screen-players': 'nav-players',
      'screen-stats': 'nav-stats',
      'screen-settings': 'nav-settings'
    };
    if (map[screenId]) document.getElementById(map[screenId]).classList.add('active');
  }
  if (screenId === 'screen-play') renderPlayScreen();
  if (screenId === 'screen-tournaments') renderTournamentsScreen();
  if (screenId === 'screen-players') renderPlayersList();
  if (screenId === 'screen-stats') renderStatsScreen();
  if (screenId === 'screen-settings') renderSettingsScreen();
}

function openSettingsTab() {
  if (currentTab === 'screen-game' && game) {
    saveAppData(false);
    clearAllTimers();
    game = null;
  }
  closeModal();
  switchTab('screen-settings');
}

/* ============================================================================
5. ONGLET JOUER
   ============================================================================ */
function renderPlayScreen() {
  updateHeaderBankroll();
  updatePwaInstallUI();

  const resumeBox = document.getElementById('resume-container');
  const resumeItems = [];
  if (appData.savedGame) {
    const sg = appData.savedGame;
    resumeItems.push(`
      <button onclick="resumeSavedGame()" class="btn-gold w-full py-3.5 px-4 rounded-2xl font-extrabold text-sm flex items-center justify-between">
        <span class="flex items-center gap-2">
          <span class="text-lg">▶️</span>
          <span class="text-left leading-tight">
            <div>Reprendre la partie en cours</div>
            <div class="text-[11px] font-semibold opacity-80">${sg.tableName} • Nous ${sg.scores[0]} - ${sg.scores[1]} Eux</div>
          </span>
        </span>
        <span>›</span>
      </button>
    `);
  }
  if (appData.activeTournament && !appData.activeTournament.finished) {
    const t = appData.activeTournament;
    resumeItems.push(`
      <button onclick="switchTab('screen-tournaments')" class="w-full py-3 px-4 rounded-2xl bg-emerald-800/80 border border-yellow-400/50 font-extrabold text-sm text-yellow-200 flex items-center justify-between">
        <span class="flex items-center gap-2"><span class="text-lg">🏆</span><span>Reprendre : ${t.name}</span></span>
        <span>›</span>
      </button>
    `);
  }
  if (resumeItems.length > 0) {
    resumeBox.innerHTML = resumeItems.join('');
    resumeBox.classList.remove('hidden'); resumeBox.classList.add('flex');
  } else {
    resumeBox.classList.add('hidden'); resumeBox.classList.remove('flex');
  }

  const sel = document.getElementById('play-partner-select');
  const friends = BOTS_POOL.filter(b => isFriend(b.id));
  let opts = `<option value="random">🎲 Partenaire aléatoire (niveau de la table)</option>`;
  if (friends.length > 0) {
    opts += `<optgroup label="Mes Amis ★">` + friends.map(b =>
      `<option value="${b.id}" ${appData.selectedPartnerId === b.id ? 'selected' : ''}>★ ${b.name} (${renderStars(b.level)} ${b.levelLabel})</option>`
    ).join('') + `</optgroup>`;
  }
  sel.innerHTML = opts;
  if (appData.selectedPartnerId !== 'random' && !isFriend(appData.selectedPartnerId)) appData.selectedPartnerId = 'random';
  sel.value = appData.selectedPartnerId;
  document.getElementById('partner-mode-badge').textContent = friends.length > 0 ? `${friends.length} ami${friends.length > 1 ? 's' : ''}` : 'Ajoutez des amis ★';
  document.getElementById('play-target-label').textContent = `Partie en ${appData.settings.targetScore} pts`;

  document.getElementById('tables-list').innerHTML = CASH_TABLES.map(t => {
    const canAfford = appData.bankroll >= t.bet;
    return `
      <div class="bg-black/30 border ${canAfford ? 'border-white/15' : 'border-rose-500/35'} rounded-2xl p-3.5 flex flex-col gap-2">
        <div class="flex items-start justify-between gap-2">
          <div>
            <div class="font-extrabold text-base text-white">${t.name}</div>
            <div class="text-[11px] font-bold text-yellow-300">${t.badge}</div>
          </div>
          <div class="text-right">
            <div class="text-xs font-extrabold text-emerald-300">Gain : 🪙 ${formatChips(t.reward)}</div>
            <div class="text-[11px] text-emerald-100/75">Mise : 🪙 ${formatChips(t.bet)}</div>
          </div>
        </div>
        <p class="text-xs text-emerald-100/80">${t.desc}</p>
        <button onclick="startCashTable('${t.id}')" class="w-full py-2.5 rounded-xl font-extrabold text-sm ${canAfford ? 'btn-gold' : 'bg-stone-800 text-rose-200 border border-rose-500/40'}">
          ${canAfford ? `Jouer (Mise 🪙 ${formatChips(t.bet)})` : `Solde insuffisant (Recharger)`}
        </button>
      </div>
    `;
  }).join('');
}

function onPlayPartnerChange() { appData.selectedPartnerId = document.getElementById('play-partner-select').value; saveAppData(false); }
function pickBotsForLevels(levels, excludeIds = []) { return BOTS_POOL.filter(b => levels.includes(b.level) && !excludeIds.includes(b.id)).sort(() => Math.random() - 0.5); }

function startCashTable(tableId) {
  const table = CASH_TABLES.find(t => t.id === tableId);
  if (!table) return;
  if (appData.bankroll < table.bet) { openInsufficientChipsModal(table.bet); return; }
  appData.bankroll -= table.bet;
  const partner = (appData.selectedPartnerId !== 'random' && isFriend(appData.selectedPartnerId))
    ? getBotById(appData.selectedPartnerId)
    : pickBotsForLevels(table.levels)[0];
  const opponents = pickBotsForLevels(table.levels, [partner.id]).slice(0, 2);
  startNewGame({
    mode: 'cash', tableId: table.id, tableName: table.name, bet: table.bet,
    reward: table.reward, targetScore: appData.settings.targetScore, bots: [opponents[0], partner, opponents[1]]
  });
}

function openInsufficientChipsModal(needed) {
  openModal(`
    <div class="p-5 text-center">
      <div class="text-3xl mb-2">🪙</div>
      <h3 class="font-serif-title text-xl font-bold text-yellow-300 mb-2">Solde insuffisant</h3>
      <p class="text-sm text-emerald-100/90 mb-5">Il vous faut <b>${formatChips(needed)} jetons</b> (vous en avez ${formatChips(appData.bankroll)}). Vous pouvez recharger votre banque immédiatement.</p>
      <div class="flex flex-col gap-2.5">
        <button onclick="rechargeChips(1000); closeModal(); renderPlayScreen();" class="btn-gold w-full py-3 rounded-xl font-extrabold text-sm">🪙 Recharger +1 000 jetons</button>
        <button onclick="closeModal()" class="btn-glass w-full py-2.5 rounded-xl font-bold text-sm">Fermer</button>
      </div>
    </div>
  `);
}

function rechargeChips(amount) {
  appData.bankroll += amount;
  saveAppData(false);
  updateHeaderBankroll();
  showToast(`+${formatChips(amount)} jetons ajoutés !`);
}

/* ============================================================================
6. ONGLET JOUEURS
   ============================================================================ */
function setPlayerFilter(f) { currentPlayerFilter = f; renderPlayersList(); }

function getBotTraitBadges(bot) {
  const t = (bot && bot.traits) ? bot.traits : {};
  const badges = [];
  if (t.favSuit && SUIT_NAMES[t.favSuit] && SUIT_SYMBOLS[t.favSuit]) {
    badges.push(`Aime ${SUIT_NAMES[t.favSuit]} ${SUIT_SYMBOLS[t.favSuit]}`);
  }
  if (t.bidOffset <= -4) badges.push('Audacieux');
  else if (t.bidOffset >= 4) badges.push('Prudent');
  if (t.trumpStyle === 'hunter') badges.push("Chasse l'atout");
  else if (t.trumpStyle === 'saver') badges.push('Économe');
  if (t.teamPlay === 'generous') badges.push('Bon partenaire');
  else if (t.teamPlay === 'selfish') badges.push('Joue solo');
  if (t.leadStyle === 'aces') badges.push('Tire ses As');
  else if (t.leadStyle === 'protect10') badges.push('Protège ses 10');
  else if (t.leadStyle === 'bold') badges.push('Agressif');
  if (t.pace <= 0.85) badges.push('Joue vite');
  else if (t.pace >= 1.2) badges.push('Posé');
  if (badges.length === 0) badges.push('Équilibré');
  return badges.slice(0, 2);
}

function renderBotTraitBadges(bot, centered = false) {
  const badges = getBotTraitBadges(bot);
  if (!badges.length) return '';
  return `<div class="flex flex-wrap gap-1 ${centered ? 'justify-center mt-2' : ''}">${badges.map(label => `<span class="trait-badge">${label}</span>`).join('')}</div>`;
}

function renderPlayersList() {
  const search = (document.getElementById('player-search').value || '').trim().toLowerCase();
  ['all', 'friends', '1', '2', '3'].forEach(k => {
    const btn = document.getElementById(`pf-${k}`);
    if (btn) {
      btn.className = currentPlayerFilter === k
        ? 'py-1.5 rounded-lg text-[11px] font-extrabold bg-yellow-400 text-stone-900'
        : 'py-1.5 rounded-lg text-[11px] font-bold btn-glass text-white';
    }
  });
  const filtered = BOTS_POOL.filter(b => {
    if (currentPlayerFilter === 'friends' && !isFriend(b.id)) return false;
    if (['1', '2', '3'].includes(currentPlayerFilter) && String(b.level) !== currentPlayerFilter) return false;
    if (search && !b.name.toLowerCase().includes(search) && !b.city.toLowerCase().includes(search)) return false;
    return true;
  });
  document.getElementById('players-count').textContent = `${filtered.length} joueur${filtered.length > 1 ? 's' : ''} affiché${filtered.length > 1 ? 's' : ''} • ${appData.friends.length} ami${appData.friends.length > 1 ? 's' : ''}`;
  const listEl = document.getElementById('players-list');
  if (filtered.length === 0) { listEl.innerHTML = `<div class="text-center py-10 text-emerald-200/75 text-sm">Aucun joueur trouvé.</div>`; return; }
  listEl.innerHTML = filtered.map(b => {
    const friend = isFriend(b.id);
    const ps = appData.stats.partnerStats[b.id] || { played: 0, won: 0 };
    const statStr = ps.played > 0 ? `${ps.won}/${ps.played} victoires ensemble` : 'Pas encore joué ensemble';
    return `
      <div class="bg-black/30 border ${friend ? 'border-yellow-400/50' : 'border-white/10'} rounded-2xl p-3 flex flex-col gap-2">
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-11 h-11 rounded-full flex items-center justify-center font-extrabold text-sm text-white shadow shrink-0" style="background:${b.color}">${b.initials}</div>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="font-extrabold text-sm text-white truncate">${b.name}</span>
                <span class="text-[11px] text-yellow-300 font-bold shrink-0">${renderStars(b.level)}</span>
              </div>
              <div class="text-[11px] text-emerald-300 font-semibold">${b.city} • ${b.levelLabel}</div>
              <div class="text-[10px] text-emerald-100/70">${statStr}</div>
            </div>
          </div>
          <button onclick="toggleFriend('${b.id}'); renderPlayersList();" class="p-2 rounded-xl bg-black/30 border border-white/10 text-lg leading-none shrink-0" title="Ami">
            ${friend ? '<span class="text-yellow-400">★</span>' : '<span class="text-white/35">☆</span>'}
          </button>
        </div>
        ${renderBotTraitBadges(b, false)}
        <p class="text-[11px] text-emerald-100/80 leading-snug">${b.bio}</p>
        <button onclick="selectPartnerAndGoPlay('${b.id}')" class="w-full py-2 rounded-xl bg-emerald-800/70 border border-emerald-400/30 text-xs font-bold text-white">Jouer avec ${b.name}</button>
      </div>
    `;
  }).join('');
}

function selectPartnerAndGoPlay(botId) {
  if (!isFriend(botId)) toggleFriend(botId);
  appData.selectedPartnerId = botId;
  saveAppData(false);
  switchTab('screen-play');
  showToast(`${getBotById(botId).name} choisi comme partenaire ★`);
}

/* ============================================================================
7. ONGLET TOURNOIS
   ============================================================================ */
function renderTournamentsScreen() {
  const container = document.getElementById('tournaments-content');
  if (appData.activeTournament) { renderActiveTournamentView(container); return; }
  const friends = BOTS_POOL.filter(b => isFriend(b.id));
  const partnerSelectHtml = `
    <div class="bg-black/30 border border-yellow-400/30 rounded-2xl p-3">
      <div class="text-xs font-extrabold uppercase tracking-wider text-yellow-300 mb-1.5">Partenaire pour le tournoi</div>
      <select id="tourn-partner-select" class="w-full bg-emerald-950 text-white font-semibold p-2.5 rounded-xl border border-emerald-700 text-sm">
        <option value="random">🎲 Partenaire tiré dans le pool du tournoi</option>
        ${friends.map(b => `<option value="${b.id}" ${appData.selectedPartnerId === b.id ? 'selected' : ''}>★ ${b.name} (${renderStars(b.level)} ${b.levelLabel})</option>`).join('')}
      </select>
    </div>
  `;
  container.innerHTML = partnerSelectHtml + TOURNAMENT_DEFS.map(t => {
    const canAfford = appData.bankroll >= t.entryFee;
    const formatDesc = t.type === 'bracket'
      ? `${t.playersCount} joueurs (${t.teamsCount} équipes) • Élimination directe`
      : `${t.playersCount} joueurs (${t.teamsCount} équipes) • Championnat 4 manches`;
    return `
      <div class="bg-black/30 border border-white/15 rounded-2xl p-3.5 flex flex-col gap-2">
        <div class="flex items-start justify-between gap-2">
          <div>
            <div class="font-serif-title text-lg font-bold text-yellow-300">${t.name}</div>
            <div class="text-[11px] font-bold text-emerald-300">${t.levelText} • Matchs en ${t.matchTarget} pts</div>
          </div>
          <div class="text-right shrink-0">
            <div class="text-xs font-extrabold text-white">Inscription</div>
            <div class="text-sm font-extrabold text-yellow-300">🪙 ${formatChips(t.entryFee)}</div>
          </div>
        </div>
        <div class="text-xs text-emerald-100/85">${formatDesc}</div>
        <div class="bg-black/25 rounded-xl px-3 py-2 text-[11px] font-bold text-yellow-200 border border-yellow-400/20">🏆 Gains : ${t.prizeText}</div>
        <button onclick="joinTournament('${t.id}')" class="w-full py-3 rounded-xl font-extrabold text-sm ${canAfford ? 'btn-gold' : 'bg-stone-800 text-rose-200 border border-rose-500/40'}">
          ${canAfford ? `S'inscrire (🪙 ${formatChips(t.entryFee)})` : `Solde insuffisant (Recharger)`}
        </button>
      </div>
    `;
  }).join('');
}

function joinTournament(defId) {
  const def = TOURNAMENT_DEFS.find(t => t.id === defId);
  if (!def) return;
  if (appData.bankroll < def.entryFee) { openInsufficientChipsModal(def.entryFee); return; }
  const selEl = document.getElementById('tourn-partner-select');
  const chosenPartnerId = selEl ? selEl.value : 'random';
  appData.bankroll -= def.entryFee;
  appData.stats.tournamentsPlayed++;
  const partnerBot = (chosenPartnerId !== 'random' && isFriend(chosenPartnerId)) ? getBotById(chosenPartnerId) : pickBotsForLevels(def.levels)[0];
  const neededBots = def.playersCount - 2;
  let pool = BOTS_POOL.filter(b => b.id !== partnerBot.id && def.levels.includes(b.level)).sort(() => Math.random() - 0.5);
  if (pool.length < neededBots) {
    const extra = BOTS_POOL.filter(b => b.id !== partnerBot.id && !pool.some(p => p.id === b.id)).sort(() => Math.random() - 0.5);
    pool = [...pool, ...extra];
  }
  const selectedBots = pool.slice(0, neededBots);
  const teams = [{ id: 'team_0', isHumanTeam: true, name: `Vous & ${partnerBot.name}`, bot1Id: null, bot2Id: partnerBot.id, avgLevel: partnerBot.level, wins: 0, points: 0 }];
  for (let i = 0; i < selectedBots.length; i += 2) {
    const b1 = selectedBots[i], b2 = selectedBots[i + 1];
    teams.push({ id: `team_${teams.length}`, isHumanTeam: false, name: `${b1.name} & ${b2.name}`, bot1Id: b1.id, bot2Id: b2.id, avgLevel: (b1.level + b2.level) / 2, wins: 0, points: 0 });
  }
  const tournament = {
    defId: def.id, name: def.name, type: def.type, matchTarget: def.matchTarget, prizes: def.prizes,
    teams, roundIndex: 0, roundsTotal: def.type === 'league' ? def.roundsTotal : Math.log2(def.teamsCount),
    rounds: [], finished: false, finalRank: null, prizeWon: 0
  };
  if (def.type === 'bracket') {
    const shuffled = [...teams].sort(() => Math.random() - 0.5);
    const firstRound = [];
    for (let i = 0; i < shuffled.length; i += 2) firstRound.push({ t1: shuffled[i].id, t2: shuffled[i + 1].id, s1: null, s2: null, winner: null });
    tournament.rounds.push(firstRound);
  } else {
    tournament.rounds.push(buildLeagueRoundPairs(teams));
  }
  appData.activeTournament = tournament;
  saveAppData(false);
  renderTournamentsScreen();
}

function buildLeagueRoundPairs(teams) {
  const sorted = [...teams].sort((a, b) => (b.wins - a.wins) || (b.points - a.points) || (Math.random() - 0.5));
  const matches = [];
  for (let i = 0; i < sorted.length; i += 2) matches.push({ t1: sorted[i].id, t2: sorted[i + 1].id, s1: null, s2: null, winner: null });
  return matches;
}

function getTeamById(tourn, teamId) { return tourn.teams.find(t => t.id === teamId); }
function getRoundLabel(tourn, idx) {
  if (tourn.type === 'league') return `Manche ${idx + 1} / ${tourn.roundsTotal}`;
  const remaining = tourn.teams.length / Math.pow(2, idx);
  if (remaining === 2) return 'Finale';
  if (remaining === 4) return 'Demi-finales';
  if (remaining === 8) return 'Quarts de finale';
  return '8èmes de finale';
}

function renderActiveTournamentView(container) {
  const t = appData.activeTournament;
  const curRound = t.rounds[t.roundIndex];
  const humanMatch = curRound ? curRound.find(m => m.t1 === 'team_0' || m.t2 === 'team_0') : null;
  const oppTeam = humanMatch ? getTeamById(t, humanMatch.t1 === 'team_0' ? humanMatch.t2 : humanMatch.t1) : null;
  let headerHtml = `
    <div class="bg-black/35 border border-yellow-400/40 rounded-2xl p-3.5">
      <div class="flex items-center justify-between">
        <div>
          <div class="font-serif-title text-xl font-bold text-yellow-300">${t.name}</div>
          <div class="text-xs text-emerald-200 font-semibold">${t.finished ? 'Tournoi terminé' : getRoundLabel(t, t.roundIndex)} • Matchs en ${t.matchTarget} pts</div>
        </div>
        ${!t.finished ? `<button onclick="confirmAbandonTournament()" class="text-[11px] text-rose-300 font-bold underline">Quitter</button>` : ''}
      </div>
  `;
  if (t.finished) {
    headerHtml += `
      <div class="mt-3 bg-black/30 rounded-xl p-3 text-center border border-yellow-400/30">
        <div class="text-3xl mb-1">${t.finalRank === 1 ? '🏆' : (t.finalRank <= 3 ? '🥈' : '👏')}</div>
        <div class="text-lg font-extrabold text-white">Classement final : ${t.finalRank}${t.finalRank === 1 ? 'er' : 'e'}</div>
        <div class="text-sm font-extrabold text-yellow-300 mt-1">${t.prizeWon > 0 ? `Gain remporté : 🪙 ${formatChips(t.prizeWon)}` : 'Merci pour votre participation !'}</div>
        <button onclick="closeFinishedTournament()" class="btn-gold w-full mt-3 py-3 rounded-xl font-extrabold text-sm">Retour aux tournois</button>
      </div>
    </div>`;
  } else if (humanMatch && oppTeam) {
    headerHtml += `
      <div class="mt-3 bg-black/30 rounded-xl p-3 border border-white/10">
        <div class="text-[11px] uppercase font-bold text-emerald-300 mb-1">Votre prochain match</div>
        <div class="text-sm font-extrabold text-white">Vous & ${getBotById(getTeamById(t, 'team_0').bot2Id).name}</div>
        <div class="text-xs text-yellow-300 font-bold my-0.5">VS</div>
        <div class="text-sm font-extrabold text-emerald-100">${oppTeam.name}</div>
        <button onclick="launchTournamentMatch()" class="btn-gold w-full mt-3 py-3 rounded-xl font-extrabold text-sm">🃏 Jouer ce match (${t.matchTarget} pts)</button>
      </div>
    </div>`;
  } else {
    headerHtml += `</div>`;
  }

  let boardHtml = '';
  if (t.type === 'bracket') {
    boardHtml = t.rounds.map((rnd, rIdx) => `
      <div class="bg-black/25 border border-white/10 rounded-2xl p-3">
        <div class="text-xs font-extrabold uppercase text-yellow-200 mb-2">${getRoundLabel(t, rIdx)}</div>
        <div class="flex flex-col gap-1.5">
          ${rnd.map(m => {
            const tm1 = getTeamById(t, m.t1), tm2 = getTeamById(t, m.t2);
            const isHuman = m.t1 === 'team_0' || m.t2 === 'team_0';
            return `
              <div class="text-xs px-2.5 py-2 rounded-xl border ${isHuman ? 'bg-yellow-400/15 border-yellow-400/50' : 'bg-black/25 border-white/10'} flex items-center justify-between gap-2">
                <div class="min-w-0 flex-1">
                  <div class="${m.winner === m.t1 ? 'font-extrabold text-yellow-300' : 'text-white/85'} truncate">${tm1.name}</div>
                  <div class="${m.winner === m.t2 ? 'font-extrabold text-yellow-300' : 'text-white/85'} truncate">${tm2.name}</div>
                </div>
                <div class="text-right font-extrabold shrink-0">
                  <div class="${m.winner === m.t1 ? 'text-yellow-300' : 'text-white/60'}">${m.s1 !== null ? m.s1 : '-'}</div>
                  <div class="${m.winner === m.t2 ? 'text-yellow-300' : 'text-white/60'}">${m.s2 !== null ? m.s2 : '-'}</div>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>
    `).reverse().join('');
  } else {
    const ranked = [...t.teams].sort((a, b) => b.wins - a.wins || b.points - a.points);
    boardHtml = `
      <div class="bg-black/25 border border-white/10 rounded-2xl p-3">
        <div class="text-xs font-extrabold uppercase text-yellow-200 mb-2">Classement général (${t.teams.length} équipes)</div>
        <div class="flex flex-col gap-1.5">
          ${ranked.map((tm, idx) => `
            <div class="text-xs px-2.5 py-2 rounded-xl border ${tm.isHumanTeam ? 'bg-yellow-400/20 border-yellow-400/60' : 'bg-black/25 border-white/10'} flex items-center justify-between">
              <div class="flex items-center gap-2 min-w-0"><span class="font-extrabold text-yellow-300 w-5">${idx + 1}.</span><span class="font-bold text-white truncate">${tm.name}</span></div>
              <div class="text-right shrink-0"><span class="font-extrabold text-emerald-300">${tm.wins}V</span><span class="text-white/60 ml-1.5">${tm.points} pts</span></div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
  container.innerHTML = headerHtml + boardHtml;
}

function launchTournamentMatch() {
  const t = appData.activeTournament;
  if (!t || t.finished) return;
  const curRound = t.rounds[t.roundIndex];
  const humanMatch = curRound.find(m => m.t1 === 'team_0' || m.t2 === 'team_0');
  if (!humanMatch) return;
  const oppTeam = getTeamById(t, humanMatch.t1 === 'team_0' ? humanMatch.t2 : humanMatch.t1);
  const partnerBot = getBotById(getTeamById(t, 'team_0').bot2Id);
  startNewGame({
    mode: 'tournament', tableId: t.defId, tableName: `${t.name} • ${getRoundLabel(t, t.roundIndex)}`,
    bet: 0, reward: 0, targetScore: t.matchTarget, bots: [getBotById(oppTeam.bot1Id), partnerBot, getBotById(oppTeam.bot2Id)]
  });
}

function resolveTournamentAfterHumanMatch(weWon, ourScore, oppScore) {
  const t = appData.activeTournament;
  if (!t) return;
  const curRound = t.rounds[t.roundIndex];
  curRound.forEach(m => {
    const tm1 = getTeamById(t, m.t1), tm2 = getTeamById(t, m.t2);
    if (m.t1 === 'team_0' || m.t2 === 'team_0') {
      if (m.t1 === 'team_0') { m.s1 = ourScore; m.s2 = oppScore; m.winner = weWon ? m.t1 : m.t2; }
      else { m.s2 = ourScore; m.s1 = oppScore; m.winner = weWon ? m.t2 : m.t1; }
    } else {
      const prob1 = 0.5 + (tm1.avgLevel - tm2.avgLevel) * 0.14;
      const win1 = Math.random() < Math.max(0.2, Math.min(0.8, prob1));
      const winScore = t.matchTarget + Math.floor(Math.random() * 85);
      const loseScore = Math.max(40, t.matchTarget - 25 - Math.floor(Math.random() * 140));
      m.s1 = win1 ? winScore : loseScore; m.s2 = win1 ? loseScore : winScore; m.winner = win1 ? m.t1 : m.t2;
    }
    tm1.points += m.s1; tm2.points += m.s2;
    if (m.winner === m.t1) tm1.wins++; else tm2.wins++;
  });
  if (t.type === 'bracket') {
    if (!weWon) {
      const remainingBefore = t.teams.length / Math.pow(2, t.roundIndex);
      finishTournament(t, remainingBefore === 2 ? 2 : (remainingBefore === 4 ? 3 : remainingBefore / 2 + 1));
    } else if (curRound.length === 1) finishTournament(t, 1);
    else {
      const winners = curRound.map(m => m.winner), nextRound = [];
      for (let i = 0; i < winners.length; i += 2) nextRound.push({ t1: winners[i], t2: winners[i + 1], s1: null, s2: null, winner: null });
      t.rounds.push(nextRound); t.roundIndex++;
    }
  } else {
    if (t.roundIndex + 1 >= t.roundsTotal) {
      const ranked = [...t.teams].sort((a, b) => b.wins - a.wins || b.points - a.points);
      finishTournament(t, ranked.findIndex(tm => tm.isHumanTeam) + 1);
    } else { t.roundIndex++; t.rounds.push(buildLeagueRoundPairs(t.teams)); }
  }
  saveAppData(false);
}

function finishTournament(t, rank) {
  t.finished = true; t.finalRank = rank;
  const prize = t.prizes[rank] || 0;
  t.prizeWon = prize;
  if (prize > 0) { appData.bankroll += prize; appData.stats.totalWonChips += prize; if (prize > appData.stats.biggestWin) appData.stats.biggestWin = prize; }
  if (rank <= 3) appData.stats.tournamentPodiums++;
  if (rank === 1) appData.stats.tournamentTrophies++;
  saveAppData(false);
}

function closeFinishedTournament() { appData.activeTournament = null; saveAppData(false); renderTournamentsScreen(); }
function confirmAbandonTournament() {
  openModal(`
    <div class="p-5 text-center">
      <h3 class="font-serif-title text-xl font-bold text-yellow-300 mb-2">Abandonner le tournoi ?</h3>
      <p class="text-sm text-emerald-100/85 mb-5">Vous quitterez ce tournoi sans récompense.</p>
      <div class="flex gap-2.5">
        <button onclick="closeModal()" class="flex-1 py-3 rounded-xl btn-glass font-bold text-sm">Annuler</button>
        <button onclick="appData.activeTournament = null; saveAppData(false); closeModal(); renderTournamentsScreen();" class="flex-1 py-3 rounded-xl bg-rose-600 font-bold text-sm text-white">Abandonner</button>
      </div>
    </div>
  `);
}

/* ============================================================================
8. ONGLET STATISTIQUES
   ============================================================================ */
function renderStatsScreen() {
  const s = appData.stats;
  const winRate = s.gamesPlayed > 0 ? Math.round((s.gamesWon / s.gamesPlayed) * 100) : 0;
  const bidRate = s.bidsTaken > 0 ? Math.round((s.bidsWon / s.bidsTaken) * 100) : 0;
  const topPartners = Object.entries(s.partnerStats).filter(([_, v]) => v.played > 0)
    .map(([id, v]) => ({ bot: getBotById(id), played: v.played, won: v.won, rate: Math.round((v.won / v.played) * 100) }))
    .sort((a, b) => b.won - a.won || b.rate - a.rate).slice(0, 5);
  const partnersHtml = topPartners.length > 0
    ? topPartners.map(p => `
        <div class="flex items-center justify-between bg-black/25 px-3 py-2 rounded-xl border border-white/10">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white" style="background:${p.bot.color}">${p.bot.initials}</div>
            <div><div class="text-xs font-bold text-white">${p.bot.name} ${isFriend(p.bot.id) ? '<span class="text-yellow-400">★</span>' : ''}</div><div class="text-[10px] text-emerald-200/80">${p.won} victoire${p.won > 1 ? 's' : ''} / ${p.played}</div></div>
          </div>
          <span class="text-xs font-extrabold text-yellow-300">${p.rate}%</span>
        </div>`).join('')
    : `<p class="text-xs text-emerald-200/70 text-center py-2">Terminez une partie pour voir vos meilleurs partenaires.</p>`;

  document.getElementById('stats-content').innerHTML = `
    <div class="bg-black/30 border border-yellow-400/30 rounded-2xl p-3.5">
      <div class="flex items-center justify-between mb-1.5"><span class="text-sm font-bold text-emerald-100">Taux de victoire</span><span class="text-2xl font-extrabold text-yellow-300">${winRate}%</span></div>
      <div class="w-full h-2.5 bg-black/40 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-yellow-500 to-yellow-300 rounded-full" style="width:${winRate}%"></div></div>
      <div class="grid grid-cols-3 gap-2 mt-3 text-center">
        <div class="bg-black/25 rounded-xl py-2"><div class="text-base font-extrabold text-white">${s.gamesPlayed}</div><div class="text-[10px] text-emerald-200/80">Parties</div></div>
        <div class="bg-black/25 rounded-xl py-2"><div class="text-base font-extrabold text-emerald-400">${s.gamesWon}</div><div class="text-[10px] text-emerald-200/80">Victoires</div></div>
        <div class="bg-black/25 rounded-xl py-2"><div class="text-base font-extrabold text-yellow-300">${s.currentStreak} <span class="text-[10px] text-white/70">(Max ${s.bestStreak})</span></div><div class="text-[10px] text-emerald-200/80">Série</div></div>
      </div>
    </div>
    <div class="grid grid-cols-2 gap-2.5">
      <div class="bg-black/30 border border-white/10 rounded-2xl p-3"><div class="text-[11px] text-emerald-200/80 font-semibold">Enchères réussies</div><div class="text-lg font-extrabold text-white">${s.bidsWon} / ${s.bidsTaken}</div><div class="text-xs text-yellow-300 font-bold">${bidRate}% • ${s.chutesInflicted} chutes infligées</div></div>
      <div class="bg-black/30 border border-white/10 rounded-2xl p-3"><div class="text-[11px] text-emerald-200/80 font-semibold">Faits de jeu</div><div class="text-lg font-extrabold text-white">${s.belotes} Belotes</div><div class="text-xs text-emerald-300 font-bold">${s.capots} Capot${s.capots > 1 ? 's' : ''}</div></div>
      <div class="bg-black/30 border border-white/10 rounded-2xl p-3"><div class="text-[11px] text-emerald-200/80 font-semibold">Tournois</div><div class="text-lg font-extrabold text-white">${s.tournamentTrophies} 🏆</div><div class="text-xs text-emerald-300 font-bold">${s.tournamentPodiums} podiums / ${s.tournamentsPlayed}</div></div>
      <div class="bg-black/30 border border-white/10 rounded-2xl p-3"><div class="text-[11px] text-emerald-200/80 font-semibold">Finances</div><div class="text-lg font-extrabold text-yellow-300">🪙 ${formatChips(appData.bankroll)}</div><div class="text-[11px] text-emerald-200/80">Gagné : ${formatChips(s.totalWonChips)} (Max ${formatChips(s.biggestWin)})</div></div>
    </div>
    <div class="bg-black/30 border border-white/10 rounded-2xl p-3.5 flex flex-col gap-2"><div class="text-xs font-extrabold uppercase text-yellow-200">Meilleurs partenaires (Top 5)</div>${partnersHtml}</div>
    <button onclick="confirmResetStats()" class="py-2.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs font-bold">Réinitialiser mes statistiques</button>
  `;
}

function confirmResetStats() {
  openModal(`
    <div class="p-5 text-center">
      <h3 class="font-serif-title text-xl font-bold text-yellow-300 mb-2">Réinitialiser les stats ?</h3>
      <p class="text-sm text-emerald-100/85 mb-5">Vos statistiques seront remises à zéro. Vos jetons et vos amis seront conservés.</p>
      <div class="flex gap-2.5">
        <button onclick="closeModal()" class="flex-1 py-3 rounded-xl btn-glass font-bold text-sm">Annuler</button>
        <button onclick="appData.stats = JSON.parse(JSON.stringify(DEFAULT_DATA.stats)); saveAppData(false); closeModal(); renderStatsScreen();" class="flex-1 py-3 rounded-xl bg-rose-600 font-bold text-sm text-white">Réinitialiser</button>
      </div>
    </div>
  `);
}

/* ============================================================================
9. ONGLET RÉGLAGES (DÉDIÉ, SANS PARAMÉTRAGE PWA)
   ============================================================================ */
function renderSettingsScreen() {
  const s = appData.settings;
  const resumeBtn = appData.savedGame
    ? `<button onclick="resumeSavedGame()" class="btn-gold w-full py-3 px-4 rounded-2xl font-extrabold text-sm flex items-center justify-between">
         <span>▶️ Reprendre ma partie en cours</span><span>›</span>
       </button>`
    : '';

  document.getElementById('settings-content').innerHTML = `
    <h2 class="font-serif-title text-xl font-bold text-yellow-300 px-0.5">Réglages</h2>
    ${resumeBtn}

    <div class="bg-black/30 p-3.5 rounded-2xl border border-yellow-400/35">
      <div class="flex items-center justify-between mb-2.5">
        <span class="font-bold text-yellow-200 text-sm">Banque de jetons</span>
        <span class="font-extrabold text-lg text-yellow-300">🪙 ${formatChips(appData.bankroll)}</span>
      </div>
      <button onclick="rechargeChips(1000); renderSettingsScreen();" class="btn-gold w-full py-3 rounded-xl font-extrabold text-xs">
        🪙 Recharger la bankroll (+1 000 jetons)
      </button>
    </div>

    <div class="bg-black/30 p-3.5 rounded-2xl border border-white/15 flex flex-col gap-2.5 text-xs">
      <div>
        <div class="font-bold text-emerald-200 text-sm">Sauvegarde</div>
        <p class="text-[11px] text-emerald-100/75 mt-0.5">Enregistre vos parties et ouvre le partage vers Google Drive en un seul clic.</p>
      </div>
      <button onclick="saveAndShareToDrive()" class="btn-gold w-full py-3 rounded-xl font-extrabold text-sm">
        💾 Sauvegarder vers Google Drive
      </button>
      <button onclick="triggerImportFile()" class="btn-glass w-full py-2.5 rounded-xl font-bold text-emerald-100">
        ⬆️ Restaurer une sauvegarde (.json)
      </button>
    </div>

    <div class="bg-black/30 p-3.5 rounded-2xl border border-white/15 flex flex-col gap-3.5 text-xs">
      <div class="font-bold text-emerald-200 text-sm">Confort de jeu</div>

      <div>
        <div class="font-semibold text-emerald-100 mb-1.5">Vitesse des autres joueurs</div>
        <div class="grid grid-cols-3 gap-2">
          ${[{ k: 'slow', l: 'Lent' }, { k: 'normal', l: 'Normal' }, { k: 'fast', l: 'Rapide' }].map(o => `
            <button onclick="updateSetting('speed','${o.k}')" class="py-2.5 rounded-xl font-bold border ${s.speed === o.k ? 'bg-yellow-400 text-stone-900 border-yellow-400' : 'btn-glass text-white border-white/15'}">${o.l}</button>
          `).join('')}
        </div>
      </div>

      <div>
        <div class="font-semibold text-emerald-100 mb-1.5">Confirmation des cartes</div>
        <div class="grid grid-cols-2 gap-2">
          <button onclick="updateSetting('confirmPlay', true)" class="py-2.5 rounded-xl font-bold border ${s.confirmPlay ? 'bg-yellow-400 text-stone-900 border-yellow-400' : 'btn-glass text-white border-white/15'}">2 appuis (Recommandé)</button>
          <button onclick="updateSetting('confirmPlay', false)" class="py-2.5 rounded-xl font-bold border ${!s.confirmPlay ? 'bg-yellow-400 text-stone-900 border-yellow-400' : 'btn-glass text-white border-white/15'}">1 appui direct</button>
        </div>
      </div>

      <div>
        <div class="font-semibold text-emerald-100 mb-1.5">Score des tables classiques</div>
        <div class="grid grid-cols-2 gap-2">
          <button onclick="updateSetting('targetScore', 501)" class="py-2.5 rounded-xl font-bold border ${s.targetScore === 501 ? 'bg-yellow-400 text-stone-900 border-yellow-400' : 'btn-glass text-white border-white/15'}">501 points</button>
          <button onclick="updateSetting('targetScore', 1001)" class="py-2.5 rounded-xl font-bold border ${s.targetScore === 1001 ? 'bg-yellow-400 text-stone-900 border-yellow-400' : 'btn-glass text-white border-white/15'}">1 001 points</button>
        </div>
      </div>

      <div class="flex items-center justify-between bg-black/25 p-3 rounded-xl border border-white/10">
        <span class="font-bold text-white">🔊 Son discret des cartes</span>
        <button onclick="updateSetting('sound', ${!s.sound})" class="px-3.5 py-1.5 rounded-lg font-extrabold ${s.sound ? 'bg-emerald-500 text-stone-900' : 'bg-stone-700 text-white'}">${s.sound ? 'Activé' : 'Désactivé'}</button>
      </div>

      <div class="flex items-center justify-between bg-black/25 p-3 rounded-xl border border-white/10">
        <span class="font-bold text-white">💬 Répliques à la table</span>
        <button onclick="updateSetting('banter', ${s.banter === false ? true : false})" class="px-3.5 py-1.5 rounded-lg font-extrabold ${s.banter !== false ? 'bg-emerald-500 text-stone-900' : 'bg-stone-700 text-white'}">${s.banter !== false ? 'Activé' : 'Désactivé'}</button>
      </div>
    </div>

    <button onclick="openRulesModal()" class="btn-glass w-full py-3 rounded-xl font-bold text-xs text-white">
      📖 Règles & Points de la Belote
    </button>

    ${typeof APP_VERSION !== 'undefined' ? `
      <div class="pt-1 pb-1 text-center text-[11px] text-emerald-200/70">
        <span>Version ${APP_VERSION}</span>
        <span class="mx-1.5 opacity-50">•</span>
        <button onclick="openReleaseNotesModal()" class="underline text-yellow-300/90 font-semibold">Voir les nouveautés</button>
      </div>
    ` : ''}
  `;
}

function updateSetting(key, val) {
  appData.settings[key] = val;
  saveAppData(false);
  if (game) updateHandHint();
  renderSettingsScreen();
}

/* ============================================================================
12. RENDU DE LA TABLE DE JEU
   ============================================================================ */
function renderSeatsStatic() {
  for (let s = 1; s <= 3; s++) {
    const bot = game.players[s].bot, av = document.getElementById(`avatar-${s}`);
    av.textContent = bot.initials; av.style.backgroundColor = bot.color;
    document.getElementById(`name-${s}`).textContent = bot.name;
    if (s === 2) document.getElementById('sub-2').textContent = `Partenaire • ${renderStars(bot.level)}`;
  }
  document.getElementById('game-context-bar').textContent = game.mode === 'cash'
    ? `${game.tableName} • Gain : 🪙 ${formatChips(game.reward)} • Objectif ${game.targetScore} pts`
    : `🏆 ${game.tableName} • Objectif ${game.targetScore} pts`;
  updateFriendStarsOnTable();
}

function updateFriendStarsOnTable() {
  if (!game) return;
  for (let s = 1; s <= 3; s++) document.getElementById(`friend-${s}`).classList.toggle('hidden', !isFriend(game.players[s].bot.id));
}

const bubbleTimers = [null, null, null, null];
const officialBubbleActive = [false, false, false, false];
const banterBubbleActive = [false, false, false, false];

function setStatus(text) { document.getElementById('status-banner').textContent = text; }

function showBubble(seat, text, { isBanter = false, autoHideMs = 0 } = {}) {
  const el = document.getElementById(`bubble-${seat}`);
  if (!el) return;
  if (bubbleTimers[seat]) {
    clearTimeout(bubbleTimers[seat]);
    bubbleTimers[seat] = null;
  }
  el.textContent = text;
  el.classList.toggle('bubble-banter', isBanter);
  el.classList.remove('hidden');
  officialBubbleActive[seat] = !isBanter;
  banterBubbleActive[seat] = isBanter;
  if (autoHideMs > 0) {
    bubbleTimers[seat] = setTimeout(() => {
      el.classList.add('hidden');
      el.classList.remove('bubble-banter');
      banterBubbleActive[seat] = false;
      bubbleTimers[seat] = null;
    }, autoHideMs);
  }
}

function clearBubbles(keepBanter = false) {
  for (let s = 0; s < 4; s++) {
    if (keepBanter && banterBubbleActive[s]) continue;
    const el = document.getElementById(`bubble-${s}`);
    if (el) {
      el.classList.add('hidden');
      el.classList.remove('bubble-banter');
    }
    if (bubbleTimers[s]) {
      clearTimeout(bubbleTimers[s]);
      bubbleTimers[s] = null;
    }
    officialBubbleActive[s] = false;
    banterBubbleActive[s] = false;
  }
}

function tryShowBanter(seat, situation, { forceHighProb = false } = {}) {
  if (!appData || !appData.settings || appData.settings.banter === false) return false;
  if (typeof pickBanterLine !== 'function') return false;
  if (!game || !game.players || !game.players[seat] || !game.players[seat].bot) return false;
  if (officialBubbleActive[seat]) return false;
  if (typeof game.banterCountThisDeal !== 'number') game.banterCountThisDeal = 0;
  if (!forceHighProb && game.banterUsedThisTrick) return false;
  if (game.banterCountThisDeal >= 3) return false;

  const bot = game.players[seat].bot;
  const tone = bot.tone || 'sympa';
  const prob = forceHighProb ? 0.75 : (tone === 'discret' ? 0.10 : 0.35);
  if (Math.random() >= prob) return false;

  const line = pickBanterLine(tone, situation);
  if (!line) return false;

  game.banterUsedThisTrick = true;
  game.banterCountThisDeal++;
  showBubble(seat, line, { isBanter: true, autoHideMs: 2200 });
  return true;
}

function triggerTrickBanter(trick, winSeat, pts) {
  if (!trick || trick.length < 4 || !game || !game.trumpSuit) return;
  const trump = game.trumpSuit;
  const leadSuit = trick[0].card.suit;
  const winEntry = trick.find(t => t.seat === winSeat);

  // 1. Coupe d'un As ou d'un 10 hors atout par l'équipe adverse
  if (leadSuit !== trump && winEntry && winEntry.card.suit === trump) {
    const victims = trick.filter(t =>
      t.card.suit === leadSuit &&
      (t.card.rank === 'A' || t.card.rank === '10') &&
      (t.seat % 2) !== (winSeat % 2)
    );
    if (victims.length > 0) {
      const options = [];
      const victimBot = victims.find(v => game.players[v.seat].bot);
      if (victimBot) options.push({ seat: victimBot.seat, sit: 'cutVictim' });
      if (game.players[winSeat].bot) options.push({ seat: winSeat, sit: 'cutAuthor' });
      if (options.length > 0) {
        const pick = options[Math.floor(Math.random() * options.length)];
        tryShowBanter(pick.seat, pick.sit);
        return;
      }
    }
  }

  // 2. Gros pli (>= 24 pts) remporté par un bot
  if (pts >= 24 && game.players[winSeat].bot) {
    tryShowBanter(winSeat, 'bigTrickWin');
    return;
  }

  // 3. Beau pli (>= 18 pts) : félicitations du partenaire bot (priorité si humain)
  const partnerSeat = (winSeat + 2) % 4;
  if (pts >= 18 && game.players[partnerSeat].bot) {
    tryShowBanter(partnerSeat, 'partnerNice');
  }
}

function triggerEndDealBanter(kind, winningTeam) {
  if (!game || !game.players) return;
  if (kind === 'capot') {
    const botSeats = [1, 2, 3].filter(s => (s % 2) === winningTeam);
    if (botSeats.length === 0) return;
    const seat = botSeats[Math.floor(Math.random() * botSeats.length)];
    tryShowBanter(seat, 'capot', { forceHighProb: true });
  } else if (kind === 'chute') {
    const options = [];
    const defBotSeats = [1, 2, 3].filter(s => (s % 2) === winningTeam);
    if (defBotSeats.length > 0) {
      options.push({ seat: defBotSeats[Math.floor(Math.random() * defBotSeats.length)], sit: 'chuteWin' });
    }
    if (game.taker !== null && game.players[game.taker] && game.players[game.taker].bot) {
      options.push({ seat: game.taker, sit: 'chuteLose' });
    }
    if (options.length === 0) return;
    const pick = options[Math.floor(Math.random() * options.length)];
    tryShowBanter(pick.seat, pick.sit, { forceHighProb: true });
  }
}

function createCardHTML(card, { size = 'hand', isTrump = false, playable = true, selected = false, onClick = '' } = {}) {
  const sym = SUIT_SYMBOLS[card.suit], colorClass = SUIT_COLORS[card.suit] === 'red' ? 'suit-red' : 'suit-black';
  const trumpClass = isTrump ? 'trump-card' : '';
  if (size === 'hand') {
    return `
      <div ${onClick ? `onclick="${onClick}"` : ''} class="playing-card ${colorClass} ${trumpClass} ${playable ? 'playable' : 'unplayable'} ${selected ? 'selected' : ''} w-full max-w-[86px] h-[88px] sm:h-[98px] p-1.5">
        <div class="flex items-center justify-between leading-none"><span class="font-extrabold text-xl tracking-tighter">${card.rank}</span><span class="text-lg">${sym}</span></div>
        <div class="text-center text-3xl leading-none my-auto">${sym}</div>
        ${isTrump ? `<div class="absolute bottom-0.5 right-1 text-[8px] font-extrabold bg-yellow-400 text-stone-900 px-1 rounded">ATOUT</div>` : ''}
      </div>`;
  }
  return `<div class="playing-card trick-card-anim ${colorClass} ${trumpClass} w-[56px] h-[76px] p-1"><div class="flex items-center justify-between leading-none"><span class="font-extrabold text-sm tracking-tighter">${card.rank}</span><span class="text-xs">${sym}</span></div><div class="text-center text-2xl leading-none my-auto">${sym}</div></div>`;
}

function renderGameUI() {
  if (!game) return;
  document.getElementById('score-us').textContent = game.scores[0];
  document.getElementById('score-them').textContent = game.scores[1];
  document.getElementById('btn-last-trick').disabled = !game.lastTrick;
  const symEl = document.getElementById('trump-symbol'), lblEl = document.getElementById('trump-label'), takEl = document.getElementById('trump-taker');
  if (game.trumpSuit) {
    symEl.textContent = SUIT_SYMBOLS[game.trumpSuit];
    symEl.className = `text-2xl leading-none ${SUIT_COLORS[game.trumpSuit] === 'red' ? 'text-red-500' : 'text-white'}`;
    lblEl.textContent = SUIT_NAMES[game.trumpSuit]; takEl.textContent = `Par ${game.players[game.taker].name}`;
  } else { symEl.textContent = '🃏'; symEl.className = 'text-xl leading-none'; lblEl.textContent = 'Enchères'; takEl.textContent = game.phase === 'bidding1' ? 'Tour 1' : 'Tour 2'; }
  for (let s = 0; s < 4; s++) {
    document.getElementById(`dealer-${s}`).classList.toggle('hidden', s !== game.dealer);
    document.getElementById(`seat-${s}`).classList.toggle('active-turn-ring', s === game.currentTurn && (game.phase === 'playing' || game.phase.startsWith('bidding')));
  }
  const retCont = document.getElementById('retourne-container'), trickArea = document.getElementById('trick-area');
  if (game.phase === 'bidding1' || game.phase === 'bidding2') {
    retCont.classList.remove('hidden'); retCont.classList.add('flex'); trickArea.classList.add('hidden');
    document.getElementById('retourne-card-slot').innerHTML = createCardHTML(game.retourne, { size: 'trick' });
  } else {
    retCont.classList.add('hidden'); retCont.classList.remove('flex'); trickArea.classList.remove('hidden');
    for (let s = 0; s < 4; s++) {
      const entry = game.trick.find(t => t.seat === s);
      document.getElementById(`trick-slot-${s}`).innerHTML = entry ? createCardHTML(entry.card, { size: 'trick', isTrump: entry.card.suit === game.trumpSuit }) : '';
    }
  }
  const isHumanTurn = game.phase === 'playing' && game.currentTurn === 0 && !game.busy;
  const playableIds = isHumanTurn ? new Set(getPlayableCards(game.hands[0], game.trick, game.trumpSuit, 0).map(c => c.id)) : new Set();
  document.getElementById('player-hand').innerHTML = game.hands[0].map(card => {
    const canPlay = isHumanTurn && playableIds.has(card.id);
    return createCardHTML(card, { size: 'hand', isTrump: game.trumpSuit && card.suit === game.trumpSuit, playable: !isHumanTurn || canPlay, selected: game.selectedCardId === card.id, onClick: canPlay ? `onHumanCardTap('${card.id}')` : '' });
  }).join('');
  updateHandHint();
}

function updateHandHint() {
  const hint = document.getElementById('hand-hint');
  if (!game || game.phase !== 'playing' || game.currentTurn !== 0 || game.busy) { hint.textContent = ''; return; }
  hint.textContent = appData.settings.confirmPlay ? (game.selectedCardId ? 'Appuyez encore pour jouer' : '1er appui : choisir') : 'Appuyez sur une carte';
}

function onHumanCardTap(cardId) {
  if (game.phase !== 'playing' || game.currentTurn !== 0 || game.busy) return;
  if (appData.settings.confirmPlay) { if (game.selectedCardId === cardId) playCard(0, cardId); else { game.selectedCardId = cardId; renderGameUI(); } }
  else playCard(0, cardId);
}

function renderBiddingControls() {
  const box = document.getElementById('bidding-controls');
  box.classList.remove('hidden');
  if (game.phase === 'bidding1') {
    const suit = game.retourne.suit;
    box.innerHTML = `<div class="grid grid-cols-2 gap-2.5"><button onclick="handleBid(0, 'pass')" class="btn-glass py-3 rounded-xl font-extrabold text-sm text-white">Passer</button><button onclick="handleBid(0, 'take', '${suit}')" class="btn-gold py-3 rounded-xl font-extrabold text-sm flex items-center justify-center gap-1.5"><span>Prendre</span><span class="text-lg ${SUIT_COLORS[suit] === 'red' ? 'text-red-700' : 'text-stone-900'}">${SUIT_SYMBOLS[suit]}</span></button></div>`;
  } else {
    const others = SUITS.filter(s => s !== game.retourne.suit);
    box.innerHTML = `<div class="flex flex-col gap-2"><div class="grid grid-cols-3 gap-2">${others.map(s => `<button onclick="handleBid(0, 'take', '${s}')" class="bg-white text-stone-900 py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1 shadow"><span class="text-lg ${SUIT_COLORS[s] === 'red' ? 'text-red-600' : 'text-stone-900'}">${SUIT_SYMBOLS[s]}</span><span>${SUIT_NAMES[s]}</span></button>`).join('')}</div><button onclick="handleBid(0, 'pass')" class="btn-glass w-full py-2 rounded-xl font-bold text-xs text-white">Passer</button></div>`;
  }
}

/* ============================================================================
13. MODALES (RÈGLES, DERNIER PLI, MENU DE TABLE, FIN DE DONNE / PARTIE)
   ============================================================================ */
function openModal(html) { document.getElementById('modal-box').innerHTML = html; document.getElementById('modal-overlay').classList.remove('hidden'); }
function closeModal() { document.getElementById('modal-overlay').classList.add('hidden'); }

function openRulesModal() {
  openModal(`
    <div class="p-4 border-b border-white/10 flex items-center justify-between"><h3 class="font-serif-title text-xl font-bold text-yellow-300">📖 Règles & Points</h3><button onclick="closeModal()" class="text-white/70 text-xl font-bold px-2">✕</button></div>
    <div class="p-4 custom-scroll flex flex-col gap-3 text-xs leading-relaxed text-emerald-100">
      <div class="grid grid-cols-2 gap-2.5">
        <div class="bg-black/30 p-3 rounded-xl border border-yellow-400/30"><div class="font-extrabold text-yellow-300 text-sm mb-1">À l'Atout</div><div>Valet : <b>20</b> • 9 : <b>14</b></div><div>As : <b>11</b> • 10 : <b>10</b></div><div>Roi : <b>4</b> • Dame : <b>3</b></div><div>8 et 7 : <b>0</b></div></div>
        <div class="bg-black/30 p-3 rounded-xl border border-white/10"><div class="font-extrabold text-white text-sm mb-1">Hors Atout</div><div>As : <b>11</b> • 10 : <b>10</b></div><div>Roi : <b>4</b> • Dame : <b>3</b></div><div>Valet : <b>2</b></div><div>9, 8 et 7 : <b>0</b></div></div>
      </div>
      <div class="bg-black/25 p-3 rounded-xl border border-white/10"><ul class="list-disc pl-4 space-y-1"><li><b>Belote / Rebelote :</b> Roi + Dame d'atout = <b>+20 pts</b>.</li><li><b>Dix de der :</b> +10 pts pour le dernier pli.</li><li><b>Capot :</b> les 8 plis = <b>252 pts</b>.</li><li><b>Chute :</b> 162 pts pour la défense.</li></ul></div>
    </div>
    <div class="p-3.5 border-t border-white/10"><button onclick="closeModal()" class="btn-gold w-full py-3 rounded-xl font-extrabold text-sm">Fermer</button></div>
  `);
}

function openLastTrickModal() {
  if (!game || !game.lastTrick) return;
  openModal(`
    <div class="p-4 border-b border-white/10 flex items-center justify-between"><h3 class="font-serif-title text-lg font-bold text-yellow-300">Dernier pli joué</h3><button onclick="closeModal()" class="text-white/70 text-xl font-bold px-2">✕</button></div>
    <div class="p-4 grid grid-cols-2 gap-3 justify-items-center">${game.lastTrick.map(t => `<div class="flex flex-col items-center gap-1.5 bg-black/25 p-2.5 rounded-xl w-full"><div class="text-xs font-bold text-emerald-200">${game.players[t.seat].name}</div>${createCardHTML(t.card, { size: 'trick', isTrump: t.card.suit === game.trumpSuit })}</div>`).join('')}</div>
    <div class="p-3.5 border-t border-white/10"><button onclick="closeModal()" class="btn-gold w-full py-3 rounded-xl font-extrabold text-sm">Fermer</button></div>
  `);
}

function openGameMenuModal() {
  openModal(`
    <div class="p-4 border-b border-white/10 flex items-center justify-between"><h3 class="font-serif-title text-xl font-bold text-yellow-300">Menu de la table</h3><button onclick="closeModal()" class="text-white/70 text-xl font-bold px-2">✕</button></div>
    <div class="p-4 flex flex-col gap-2.5">
      <button onclick="closeModal(); saveAndShareToDrive();" class="btn-gold w-full py-3 rounded-xl font-extrabold text-sm">💾 Sauvegarder vers Google Drive</button>
      <button onclick="openSettingsTab()" class="btn-glass w-full py-3 rounded-xl font-bold text-sm">⚙️ Réglages (garder la partie)</button>
      <button onclick="closeModal(); openRulesModal();" class="btn-glass w-full py-3 rounded-xl font-bold text-sm">📖 Règles & Points</button>
      <button onclick="leaveTableKeepSaved()" class="w-full py-3 rounded-xl bg-emerald-800/70 border border-emerald-400/30 font-bold text-sm text-white">🏠 Retour à l'accueil (garder la partie)</button>
    </div>
    <div class="p-3.5 border-t border-white/10"><button onclick="closeModal()" class="btn-gold w-full py-3 rounded-xl font-extrabold text-sm">Reprendre</button></div>
  `);
}

function leaveTableKeepSaved() { saveAppData(true); clearAllTimers(); game = null; closeModal(); switchTab('screen-play'); }

function openBotQuickModal(seat) {
  if (!game) return;
  const bot = game.players[seat].bot, friend = isFriend(bot.id);
  const role = seat === 2 ? 'Votre Partenaire (Nord)' : (seat === 1 ? 'Adversaire (Est)' : 'Adversaire (Ouest)');
  openModal(`
    <div class="p-5 text-center">
      <div class="w-14 h-14 rounded-full mx-auto flex items-center justify-center font-extrabold text-lg text-white shadow-lg mb-2" style="background:${bot.color}">${bot.initials}</div>
      <h3 class="font-serif-title text-2xl font-bold text-white">${bot.name}</h3>
      <div class="text-xs font-bold text-yellow-300">${renderStars(bot.level)} ${bot.levelLabel} • ${bot.city}</div>
      <div class="text-[11px] text-emerald-300 mt-0.5">${role}</div>
      ${renderBotTraitBadges(bot, true)}
      <p class="text-xs text-emerald-100/85 mt-3 mb-4 leading-relaxed">${bot.bio}</p>
      <div class="flex flex-col gap-2">
        <button onclick="toggleFriend('${bot.id}'); updateFriendStarsOnTable(); openBotQuickModal(${seat});" class="w-full py-3 rounded-xl font-extrabold text-sm ${friend ? 'bg-stone-700 text-white' : 'btn-gold'}">${friend ? '★ Retirer de mes Amis' : '☆ Ajouter à mes Amis'}</button>
        <button onclick="closeModal()" class="btn-glass w-full py-2.5 rounded-xl font-bold text-sm">Fermer</button>
      </div>
    </div>
  `);
}

function showDealSummaryModal(title, subtitle, dealScore, beloteUs, beloteThem) {
  openModal(`
    <div class="p-5 text-center">
      <h3 class="font-serif-title text-2xl font-bold text-yellow-300">${title}</h3>
      <p class="text-xs text-emerald-200 mt-1 mb-4">${subtitle}</p>
      <div class="grid grid-cols-2 gap-3 mb-4">
        <div class="bg-black/30 p-3 rounded-xl border border-emerald-400/30"><div class="text-xs font-bold uppercase text-emerald-300">Nous</div><div class="text-2xl font-extrabold text-white mt-0.5">+${dealScore[0]}</div>${beloteUs ? `<div class="text-[10px] text-yellow-300 font-bold">dont Belote +20</div>` : ''}<div class="text-xs text-emerald-200/80 mt-1">Total : <b>${game.scores[0]}</b> / ${game.targetScore}</div></div>
        <div class="bg-black/30 p-3 rounded-xl border border-rose-400/30"><div class="text-xs font-bold uppercase text-rose-300">Eux</div><div class="text-2xl font-extrabold text-white mt-0.5">+${dealScore[1]}</div>${beloteThem ? `<div class="text-[10px] text-yellow-300 font-bold">dont Belote +20</div>` : ''}<div class="text-xs text-rose-200/80 mt-1">Total : <b>${game.scores[1]}</b> / ${game.targetScore}</div></div>
      </div>
      <button onclick="closeModal(); game.dealer=(game.dealer+1)%4; startNewDeal();" class="btn-gold w-full py-3.5 rounded-xl font-extrabold text-base">Donne suivante →</button>
    </div>
  `);
}

function showGameOverModal(weWon, lastTitle, dealScore) {
  const partner = game.players[2].bot, friend = isFriend(partner.id), isTourn = game.mode === 'tournament';
  openModal(`
    <div class="p-5 text-center">
      <div class="text-4xl mb-1">${weWon ? '🏆' : '👏'}</div>
      <h3 class="font-serif-title text-2xl font-extrabold ${weWon ? 'text-yellow-300' : 'text-white'}">${weWon ? 'Victoire !' : 'Partie terminée'}</h3>
      <p class="text-xs text-emerald-200 mt-1 mb-3">${lastTitle} (+${dealScore[0]} / +${dealScore[1]})</p>
      ${game.mode === 'cash' && weWon ? `<div class="mb-3 py-2 px-3 rounded-xl bg-yellow-400/20 border border-yellow-400/50 text-yellow-300 font-extrabold text-sm">Gain remporté : 🪙 +${formatChips(game.reward)}</div>` : ''}
      <div class="grid grid-cols-2 gap-3 mb-4">
        <div class="bg-black/35 p-3 rounded-xl border border-yellow-400/40"><div class="text-xs uppercase font-bold text-emerald-300">Nous</div><div class="text-3xl font-extrabold text-white">${game.scores[0]}</div></div>
        <div class="bg-black/35 p-3 rounded-xl border border-white/15"><div class="text-xs uppercase font-bold text-rose-300">Eux</div><div class="text-3xl font-extrabold text-white">${game.scores[1]}</div></div>
      </div>
      <div class="bg-black/25 p-2.5 rounded-xl border border-white/10 mb-4 flex items-center justify-between">
        <div class="flex items-center gap-2 text-left"><div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white" style="background:${partner.color}">${partner.initials}</div><div><div class="text-xs font-bold text-white">Partenaire : ${partner.name}</div><div class="text-[10px] text-emerald-200/80">${friend ? 'Dans vos amis ★' : 'Ajouter en ami ?'}</div></div></div>
        <button onclick="toggleFriend('${partner.id}'); showGameOverModal(${weWon}, '${lastTitle.replace(/'/g, "\\'")}', [${dealScore[0]}, ${dealScore[1]}]);" class="px-3 py-1.5 rounded-lg text-xs font-bold ${friend ? 'bg-stone-700 text-white' : 'bg-yellow-400 text-stone-900'}">${friend ? '★ Ami' : '☆ Ajouter'}</button>
      </div>
      <div class="flex flex-col gap-2">
        ${isTourn ? `<button onclick="closeModal(); game=null; switchTab('screen-tournaments');" class="btn-gold w-full py-3.5 rounded-xl font-extrabold text-sm">🏆 Voir le tableau du tournoi</button>` : `<button onclick="closeModal(); startCashTable('${game.tableId}');" class="btn-gold w-full py-3.5 rounded-xl font-extrabold text-sm">🔄 Rejouer (${game.tableName})</button><button onclick="closeModal(); game=null; switchTab('screen-play');" class="btn-glass w-full py-3 rounded-xl font-bold text-sm">Retour aux tables</button>`}
      </div>
    </div>
  `);
}

/* ============================================================================
14. INSTALLATION PWA (SILENCIEUSE) & INITIALISATION
   ============================================================================ */
let deferredInstallPrompt = null;
function isStandalone() { return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; }
function isIosSafari() { return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream; }

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstallPrompt = e; updatePwaInstallUI(); });
window.addEventListener('appinstalled', () => { deferredInstallPrompt = null; updatePwaInstallUI(); showToast('Application installée !'); });

function updatePwaInstallUI() {
  const banner = document.getElementById('pwa-install-banner');
  if (!banner) return;
  if (!isStandalone() && (deferredInstallPrompt || isIosSafari())) {
    banner.innerHTML = `<button onclick="triggerPwaInstall()" class="w-full py-3 px-4 rounded-2xl bg-emerald-900/80 border border-yellow-400/50 text-yellow-200 font-extrabold text-sm flex items-center justify-between shadow-lg"><span class="flex items-center gap-2"><span class="text-lg">📲</span><span>Installer l'appli sur le téléphone</span></span><span>›</span></button>`;
    banner.classList.remove('hidden');
  } else banner.classList.add('hidden');
}

async function triggerPwaInstall() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    if (choice && choice.outcome === 'accepted') { deferredInstallPrompt = null; updatePwaInstallUI(); }
  } else if (isIosSafari()) {
    openModal(`
      <div class="p-5 text-center">
        <div class="text-3xl mb-2">📲</div>
        <h3 class="font-serif-title text-xl font-bold text-yellow-300 mb-2">Installer sur iPhone / iPad</h3>
        <div class="text-left text-xs text-emerald-100 space-y-3 bg-black/30 p-3.5 rounded-xl border border-white/10 mb-4">
          <div class="flex items-start gap-2.5"><span class="bg-yellow-400 text-stone-900 font-extrabold w-5 h-5 rounded-full flex items-center justify-center shrink-0">1</span><p>Appuyez sur <b>Partager</b> (⬆️) en bas de Safari.</p></div>
          <div class="flex items-start gap-2.5"><span class="bg-yellow-400 text-stone-900 font-extrabold w-5 h-5 rounded-full flex items-center justify-center shrink-0">2</span><p>Choisissez <b>« Sur l'écran d'accueil »</b>, puis <b>Ajouter</b>.</p></div>
        </div>
        <button onclick="closeModal()" class="btn-gold w-full py-3 rounded-xl font-extrabold text-sm">Compris</button>
      </div>
    `);
  }
}

function openReleaseNotesModal() {
  if (typeof RELEASE_NOTES === 'undefined') return;
  const itemsHtml = (RELEASE_NOTES.items || []).map(item => `
    <li class="flex items-start gap-2.5">
      <span class="text-yellow-300 font-extrabold leading-5 shrink-0">•</span>
      <span class="leading-relaxed">${item}</span>
    </li>
  `).join('');
  openModal(`
    <div class="p-4 border-b border-white/10 flex items-center justify-between">
      <div>
        <h3 class="font-serif-title text-xl font-bold text-yellow-300">${RELEASE_NOTES.title}</h3>
        ${RELEASE_NOTES.subtitle ? `<p class="text-[11px] text-emerald-200/80 mt-0.5">${RELEASE_NOTES.subtitle}</p>` : ''}
      </div>
      <button onclick="dismissReleaseNotesModal()" class="text-white/70 text-xl font-bold px-2 shrink-0" aria-label="Fermer">✕</button>
    </div>
    <div class="p-5 custom-scroll">
      <ul class="space-y-3.5 text-sm text-emerald-50">
        ${itemsHtml}
      </ul>
    </div>
    <div class="p-4 border-t border-white/10">
      <button onclick="dismissReleaseNotesModal()" class="btn-gold w-full py-3.5 rounded-xl font-extrabold text-sm">
        C'est noté, à table !
      </button>
    </div>
  `);
}

function dismissReleaseNotesModal() {
  if (typeof APP_VERSION !== 'undefined') {
    appData.lastSeenVersion = APP_VERSION;
    saveAppData(false);
  }
  closeModal();
}

function checkReleaseNotesOnLaunch() {
  if (typeof APP_VERSION === 'undefined' || typeof RELEASE_NOTES === 'undefined') return;
  if (!hasExistingStorage) {
    appData.lastSeenVersion = APP_VERSION;
    saveAppData(false);
    return;
  }
  if (appData.lastSeenVersion !== APP_VERSION) {
    openReleaseNotesModal();
  }
}

window.onload = function () {
  updateHeaderBankroll();
  switchTab('screen-play');
  checkReleaseNotesOnLaunch();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
};
