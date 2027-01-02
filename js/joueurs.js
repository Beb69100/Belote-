/* ============================================================================
1. POOL DE 52 JOUEURS IA (18 Détente, 18 Club, 16 Stratège)
   ============================================================================ */
const DEFAULT_BOT_TRAITS = {
  bidOffset: 0,
  favSuit: null,
  trumpStyle: 'balanced',
  teamPlay: 'balanced',
  leadStyle: 'balanced',
  pace: 1.0
};

const RAW_BOTS = [
  ['gerard',    'Gérard',      'Bordeaux',     1, '#0284c7', 'Joue pour le plaisir, toujours de bonne humeur.',             { bidOffset: -1, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'balanced',  pace: 1.0  }, 'chambreur'],
  ['monique',   'Monique',     'Tours',        1, '#db2777', 'Souriante et calme, aime les parties tranquilles.',           { bidOffset:  2, favSuit: null, trumpStyle: 'saver',    teamPlay: 'generous', leadStyle: 'balanced',  pace: 1.25 }, 'sympa'],
  ['andre',     'André',       'Dijon',        1, '#d97706', 'Tente volontiers sa chance dès le premier tour.',              { bidOffset: -6, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'bold',      pace: 1.0  }, 'chambreur'],
  ['paulette',  'Paulette',    'Limoges',      1, '#7c3aed', 'Joue à l’instinct, sans jamais se presser.',                  { bidOffset: -2, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'balanced',  pace: 1.25 }, 'discret'],
  ['roger',     'Roger',       'Nancy',        1, '#0d9488', 'Fidèle du café du coin, amateur de belote simple.',           { bidOffset:  0, favSuit: 'S',  trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'balanced',  pace: 1.0  }, 'sympa'],
  ['simone',    'Simone',      'Poitiers',     1, '#e11d48', 'Apprécie les belles cartes et les parties détendues.',        { bidOffset:  3, favSuit: null, trumpStyle: 'balanced', teamPlay: 'generous', leadStyle: 'balanced',  pace: 1.0  }, 'sympa'],
  ['marcelle',  'Marcelle',    'Angers',       1, '#9333ea', 'Toujours prête pour une revanche amicale.',                   { bidOffset: -3, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'bold',      pace: 1.0  }, 'chambreur'],
  ['lucien',    'Lucien',      'Pau',          1, '#2563eb', 'Aime les coups d’éclat, parfois un peu audacieux.',           { bidOffset: -7, favSuit: null, trumpStyle: 'hunter',   teamPlay: 'selfish',  leadStyle: 'bold',      pace: 0.8  }, 'chambreur'],
  ['odette',    'Odette',      'Vannes',       1, '#059669', 'Ne se laisse jamais impressionner par les enchères.',         { bidOffset: -4, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'bold',      pace: 1.0  }, 'raleur'],
  ['fernand',   'Fernand',     'Béziers',      1, '#ca8a04', 'Joue vite et garde toujours le sourire.',                     { bidOffset: -2, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'balanced',  pace: 0.8  }, 'chambreur'],
  ['yvonne',    'Yvonne',      'Caen',         1, '#be185d', 'Préfère assurer plutôt que de risquer la chute.',             { bidOffset:  6, favSuit: null, trumpStyle: 'saver',    teamPlay: 'generous', leadStyle: 'protect10', pace: 1.25 }, 'discret'],
  ['maurice',   'Maurice',     'Troyes',       1, '#0369a1', 'Un compagnon de table jovial et fair-play.',                  { bidOffset:  0, favSuit: null, trumpStyle: 'balanced', teamPlay: 'generous', leadStyle: 'balanced',  pace: 1.0  }, 'sympa'],
  ['denise',    'Denise',      'Albi',         1, '#6d28d9', 'Aime beaucoup couper quand elle a du jeu.',                   { bidOffset: -2, favSuit: null, trumpStyle: 'hunter',   teamPlay: 'balanced', leadStyle: 'bold',      pace: 1.0  }, 'chambreur'],
  ['robert',    'Robert',      'Valence',      1, '#15803d', 'Joue au feeling, idéal pour se détendre.',                    { bidOffset: -3, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'balanced',  pace: 1.0  }, 'chambreur'],
  ['yvette',    'Yvette',      'La Rochelle',  1, '#b45309', 'Très conviviale, adore les parties en famille.',              { bidOffset:  1, favSuit: null, trumpStyle: 'balanced', teamPlay: 'generous', leadStyle: 'balanced',  pace: 1.0  }, 'sympa'],
  ['emile',     'Émile',       'Tarbes',       1, '#1d4ed8', 'Prend souvent à Cœur par superstition.',                      { bidOffset: -2, favSuit: 'H',  trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'balanced',  pace: 1.0  }, 'sympa'],
  ['suzy',      'Suzy',        'Chambéry',     1, '#c026d3', 'Joue léger et ne regrette jamais une carte.',                 { bidOffset: -3, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'bold',      pace: 0.8  }, 'chambreur'],
  ['dédé',      'Dédé',        'Marseille',    1, '#ea580c', 'Parle fort, rit beaucoup et joue avec panache.',              { bidOffset: -8, favSuit: null, trumpStyle: 'hunter',   teamPlay: 'selfish',  leadStyle: 'bold',      pace: 0.8  }, 'chambreur'],

  ['marcel',    'Marcel',      'Lyon',         2, '#059669', 'Partenaire fiable qui charge bien quand vous êtes maître.',   { bidOffset:  0, favSuit: null, trumpStyle: 'balanced', teamPlay: 'generous', leadStyle: 'balanced',  pace: 1.0  }, 'sympa'],
  ['colette',   'Colette',     'Nantes',       2, '#e11d48', 'Très sérieuse sur les règles, ne rate jamais une belote.',    { bidOffset:  1, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'protect10', pace: 1.0  }, 'hautain'],
  ['bernard',   'Bernard',     'Lille',        2, '#2563eb', 'Fait tomber les atouts dès qu’il prend la main.',             { bidOffset: -1, favSuit: null, trumpStyle: 'hunter',   teamPlay: 'balanced', leadStyle: 'bold',      pace: 1.0  }, 'raleur'],
  ['lucette',   'Lucette',     'Toulouse',     2, '#9333ea', 'Joue proprement et défend bien son contrat.',                 { bidOffset:  2, favSuit: null, trumpStyle: 'balanced', teamPlay: 'generous', leadStyle: 'protect10', pace: 1.0  }, 'sympa'],
  ['jacques',   'Jacques',     'Rennes',       2, '#0284c7', 'Régulier et appliqué, un vrai joueur de club.',               { bidOffset:  0, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'balanced',  pace: 1.0  }, 'discret'],
  ['christiane','Christiane',  'Strasbourg',   2, '#db2777', 'Sait reconnaître une bonne main au deuxième tour.',           { bidOffset: -1, favSuit: 'D',  trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'balanced',  pace: 1.0  }, 'chambreur'],
  ['michel',    'Michel',      'Grenoble',     2, '#d97706', 'Solide en défense, ne donne pas ses points facilement.',      { bidOffset:  2, favSuit: null, trumpStyle: 'saver',    teamPlay: 'balanced', leadStyle: 'protect10', pace: 1.0  }, 'raleur'],
  ['nicole',    'Nicole',      'Montpellier',  2, '#0f766e', 'Aime tirer ses As rapidement pour sécuriser le pli.',         { bidOffset:  0, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'aces',      pace: 0.8  }, 'chambreur'],
  ['alain',     'Alain',       'Clermont',     2, '#4f46e5', 'Bon partenaire, attentif aux cartes du tapis.',               { bidOffset:  0, favSuit: null, trumpStyle: 'balanced', teamPlay: 'generous', leadStyle: 'balanced',  pace: 1.0  }, 'sympa'],
  ['danielle',  'Danielle',    'Reims',        2, '#be123c', 'Équilibrée et patiente, rarement prise en défaut.',           { bidOffset:  1, favSuit: null, trumpStyle: 'saver',    teamPlay: 'balanced', leadStyle: 'balanced',  pace: 1.25 }, 'sympa'],
  ['patrick',   'Patrick',     'Brest',        2, '#0369a1', 'Joue franc et n’hésite pas à prendre avec le Valet.',         { bidOffset: -4, favSuit: null, trumpStyle: 'hunter',   teamPlay: 'balanced', leadStyle: 'bold',      pace: 0.8  }, 'chambreur'],
  ['martine',   'Martine',     'Avignon',      2, '#7c3aed', 'Très constante, apprécie les tournois du club.',              { bidOffset:  1, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'balanced',  pace: 1.0  }, 'sympa'],
  ['daniel',    'Daniel',      'Orléans',      2, '#15803d', 'Bonne lecture du jeu, partenaire très rassurant.',            { bidOffset:  0, favSuit: null, trumpStyle: 'balanced', teamPlay: 'generous', leadStyle: 'protect10', pace: 1.0  }, 'sympa'],
  ['josiane',   'Josiane',     'Metz',         2, '#b45309', 'Aime défendre et faire chuter les preneurs téméraires.',      { bidOffset:  4, favSuit: null, trumpStyle: 'saver',    teamPlay: 'balanced', leadStyle: 'protect10', pace: 1.0  }, 'raleur'],
  ['christian', 'Christian',   'Perpignan',    2, '#1d4ed8', 'Expérimenté, sait quand économiser ses atouts.',              { bidOffset:  1, favSuit: null, trumpStyle: 'saver',    teamPlay: 'balanced', leadStyle: 'balanced',  pace: 1.0  }, 'discret'],
  ['michele',   'Michèle',     'Bayonne',      2, '#a21caf', 'Joue avec méthode et respecte toujours le partenaire.',       { bidOffset:  0, favSuit: null, trumpStyle: 'balanced', teamPlay: 'generous', leadStyle: 'balanced',  pace: 1.0  }, 'sympa'],
  ['serge',     'Serge',       'Amiens',       2, '#047857', 'Sérieux à la table, efficace sur les fins de mène.',          { bidOffset:  2, favSuit: null, trumpStyle: 'saver',    teamPlay: 'balanced', leadStyle: 'aces',      pace: 1.0  }, 'hautain'],
  ['brigitte',  'Brigitte',    'Annecy',       2, '#c2410c', 'Calme et précise, aime les belles enchères.',                 { bidOffset:  2, favSuit: 'C',  trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'balanced',  pace: 1.25 }, 'hautain'],

  ['jeannine',  'Jeannine',    'Biarritz',     3, '#b45309', 'Compte tous les atouts et protège ses 10 avec malice.',       { bidOffset:  2, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'protect10', pace: 1.0  }, 'hautain'],
  ['raymond',   'Raymond',     'Nice',         3, '#0f766e', 'Redoutable stratège, ne gâche jamais un atout.',              { bidOffset:  1, favSuit: null, trumpStyle: 'saver',    teamPlay: 'balanced', leadStyle: 'protect10', pace: 1.25 }, 'raleur'],
  ['francoise', 'Françoise',   'Aix',          3, '#be123c', 'Mémorise les As tombés et choisit finement au 2e tour.',      { bidOffset:  0, favSuit: null, trumpStyle: 'balanced', teamPlay: 'balanced', leadStyle: 'aces',      pace: 1.0  }, 'sympa'],
  ['henri',     'Henri',       'Paris',        3, '#1d4ed8', 'Le pilier du club : précis, calme et difficile à piéger.',    { bidOffset:  1, favSuit: null, trumpStyle: 'balanced', teamPlay: 'generous', leadStyle: 'protect10', pace: 1.25 }, 'hautain'],
  ['rene',      'René',        'Bordeaux',     3, '#065f46', 'Chasse l’atout avec rigueur dès qu’il prend.',                { bidOffset: -1, favSuit: null, trumpStyle: 'hunter',   teamPlay: 'balanced', leadStyle: 'balanced',  pace: 1.0  }, 'raleur'],
  ['madeleine', 'Madeleine',   'Rouen',        3, '#6d28d9', 'Excellente mémoire des couleurs déjà jouées.',                  { bidOffset:  0, favSuit: null, trumpStyle: 'balanced', teamPlay: 'generous', leadStyle: 'aces',      pace: 1.0  }, 'discret'],
  ['claude',    'Claude',      'Toulon',       3, '#0369a1', 'Sait exactement quand charger ou défausser petit.',           { bidOffset:  0, favSuit: null, trumpStyle: 'balanced', teamPlay: 'generous', leadStyle: 'protect10', pace: 1.0  }, 'sympa'],
  ['solange',   'Solange',     'Besançon',     3, '#9f1239', 'Spécialiste des fins de mène et du Dix de der.',              { bidOffset:  2, favSuit: null, trumpStyle: 'saver',    teamPlay: 'balanced', leadStyle: 'protect10', pace: 1.25 }, 'discret'],
  ['georges',   'Georges',     'Nîmes',        3, '#92400e', 'Ne prend jamais à la légère, redoutable en tournoi.',         { bidOffset:  6, favSuit: null, trumpStyle: 'saver',    teamPlay: 'balanced', leadStyle: 'protect10', pace: 1.25 }, 'hautain'],
  ['genevieve', 'Geneviève',   'Colmar',       3, '#1e40af', 'Très fine tacticienne, protège parfaitement ses maîtres.',    { bidOffset:  1, favSuit: null, trumpStyle: 'saver',    teamPlay: 'balanced', leadStyle: 'protect10', pace: 1.0  }, 'hautain'],
  ['jeanpaul',  'Jean-Paul',   'Saint-Malo',   3, '#115e59', 'Lit le jeu adverse comme un livre ouvert.',                   { bidOffset: -2, favSuit: null, trumpStyle: 'hunter',   teamPlay: 'balanced', leadStyle: 'bold',      pace: 0.8  }, 'chambreur'],
  ['therese',   'Thérèse',     'Cannes',       3, '#86198f', 'Imperturbable, maximise chaque pli remporté.',                { bidOffset:  1, favSuit: null, trumpStyle: 'balanced', teamPlay: 'selfish',  leadStyle: 'aces',      pace: 1.0  }, 'discret'],
  ['guy',       'Guy',         'Périgueux',    3, '#3730a3', 'Ancien champion régional, jeu très propre.',                  { bidOffset:  0, favSuit: null, trumpStyle: 'balanced', teamPlay: 'generous', leadStyle: 'balanced',  pace: 1.0  }, 'sympa'],
  ['anne',      'Anne-Marie',  'Chartres',     3, '#9a3412', 'Rarement en chute, gère ses atouts au millimètre.',           { bidOffset:  5, favSuit: null, trumpStyle: 'saver',    teamPlay: 'balanced', leadStyle: 'protect10', pace: 1.25 }, 'hautain'],
  ['pierre',    'Pierre',      'Chamonix',     3, '#166534', 'Calculateur précis, redouté sur la Table Royale.',            { bidOffset:  2, favSuit: null, trumpStyle: 'balanced', teamPlay: 'selfish',  leadStyle: 'aces',      pace: 1.0  }, 'hautain'],
  ['micheline', 'Micheline',   'Vichy',        3, '#881337', 'Ne laisse passer aucune erreur de la défense.',               { bidOffset: -1, favSuit: null, trumpStyle: 'hunter',   teamPlay: 'balanced', leadStyle: 'bold',      pace: 0.8  }, 'hautain']
];

const LEVEL_LABELS = { 1: 'Détente', 2: 'Club', 3: 'Stratège' };

const BOTS_POOL = RAW_BOTS.map(([id, name, city, level, color, bio, traits, tone]) => ({
  id, name, city, level, levelLabel: LEVEL_LABELS[level], color, bio,
  traits: { ...DEFAULT_BOT_TRAITS, ...(traits || {}) },
  tone: tone || 'sympa',
  initials: name.replace(/[^A-Za-zÀ-ÿ]/g, '').slice(0, 2).toUpperCase()
}));

const CASH_TABLES = [
  { id: 'cafe',     name: 'Table du Café',   bet: 50,   reward: 100,  levels: [1],    badge: '★☆☆ Détente',       desc: 'Ambiance conviviale pour jouer en douceur.' },
  { id: 'club',     name: 'Table du Club',   bet: 200,  reward: 400,  levels: [2],    badge: '★★☆ Club',          desc: 'Joueurs réguliers et parties équilibrées.' },
  { id: 'prestige', name: 'Table Prestige',  bet: 500,  reward: 1000, levels: [2, 3], badge: '★★½ Club/Stratège', desc: 'De beaux enjeux face à des joueurs aguerris.' },
  { id: 'royale',   name: 'Table Royale',    bet: 1000, reward: 2000, levels: [3],    badge: '★★★ Stratège',      desc: 'Le gratin du club pour les gros gains.' }
];

const TOURNAMENT_DEFS = [
  { id: 'village',     name: 'Tournoi du Village', type: 'bracket', playersCount: 16, teamsCount: 8,  levels: [1],       levelText: '★☆☆ Détente',  entryFee: 100,  matchTarget: 301, prizes: { 1: 600, 2: 250, 3: 100, 4: 100 }, prizeText: '1er : 600 • 2e : 250 • 3e-4e : 100' },
  { id: 'regionale',   name: 'Coupe Régionale',    type: 'bracket', playersCount: 32, teamsCount: 16, levels: [2],       levelText: '★★☆ Club',     entryFee: 250,  matchTarget: 301, prizes: { 1: 2000, 2: 800, 3: 300, 4: 300 }, prizeText: '1er : 2 000 • 2e : 800 • 3e-4e : 300' },
  { id: 'maitres',     name: 'Tournoi des Maîtres',type: 'bracket', playersCount: 32, teamsCount: 16, levels: [3],       levelText: '★★★ Stratège', entryFee: 600,  matchTarget: 301, prizes: { 1: 5500, 2: 2000, 3: 750, 4: 750 }, prizeText: '1er : 5 500 • 2e : 2 000 • 3e-4e : 750' },
  { id: 'championnat', name: 'Grand Championnat',  type: 'league',  playersCount: 52, teamsCount: 26, roundsTotal: 4, levels: [1, 2, 3], levelText: 'Tous niveaux', entryFee: 400,  matchTarget: 301, prizes: { 1: 4000, 2: 2000, 3: 1200, 4: 600, 5: 600 }, prizeText: '1er : 4 000 • 2e : 2 000 • 3e : 1 200 • 4e-5e : 600' }
];

const SUITS = ['S', 'H', 'C', 'D'];
const SUIT_SYMBOLS = { S: '♠', H: '♥', C: '♣', D: '♦' };
const SUIT_NAMES   = { S: 'Pique', H: 'Cœur', C: 'Trèfle', D: 'Carreau' };
const SUIT_COLORS  = { S: 'black', H: 'red', C: 'black', D: 'red' };
const RANKS = ['7', '8', '9', '10', 'V', 'D', 'R', 'A'];
const TRUMP_ORDER     = ['7', '8', 'D', 'R', '10', 'A', '9', 'V'];
const NON_TRUMP_ORDER = ['7', '8', '9', 'V', 'D', 'R', '10', 'A'];
const TRUMP_POINTS     = { '7': 0, '8': 0, 'D': 3, 'R': 4, '10': 10, 'A': 11, '9': 14, 'V': 20 };
const NON_TRUMP_POINTS = { '7': 0, '8': 0, '9': 0, 'V': 2, 'D': 3, 'R': 4, '10': 10, 'A': 11 };
const SPEED_MS = { slow: 1550, normal: 920, fast: 460 };
