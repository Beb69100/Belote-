/* ============================================================================
   RÉPLIQUES DES JOUEURS ("VANNES DE COMPTOIR")
   5 tempéraments × 7 situations. Phrases courtes (≤ 38 caractères).
   ============================================================================ */
const BANTER_LINES = {
  chambreur: {
    cutVictim: [
      "Aïe, mon As en fumée !",
      "Voleur de grand chemin !",
      "T'as pas honte, chef ?",
      "Celle-là, elle pique !",
      "Bien joué, filou !"
    ],
    cutAuthor: [
      "Et boum, dans la musette !",
      "Merci pour l'As, chef !",
      "Couic, merci du cadeau !",
      "Bien tenté, copain !",
      "Hop, confisqué !"
    ],
    bigTrickWin: [
      "Et boum, belle récolte !",
      "C'est pour bibi !",
      "T'as oublié tes lunettes ?",
      "Dans la besace !",
      "On prend les gros points !"
    ],
    partnerNice: [
      "Bravo chef, joli coup !",
      "La classe, partenaire !",
      "Bien vu l'artiste !",
      "Ça c'est mon équipier !"
    ],
    chuteWin: [
      "Allez, dedans les amis !",
      "La tournée est pour vous !",
      "C'était un poil court !",
      "Chute maison !"
    ],
    chuteLose: [
      "Oups, un poil ambitieux !",
      "On met ça sur le café !",
      "C'est pour la rigolade !",
      "La prochaine est bonne !"
    ],
    capot: [
      "Capot ! Et la tournée !",
      "Tous les plis, nickel !",
      "On rentre à la maison !",
      "Fanny au comptoir !"
    ]
  },

  hautain: {
    cutVictim: [
      "Quelle faute de goût…",
      "D'une vulgarité rare.",
      "Un procédé discutable.",
      "Très fin, vraiment…",
      "Passons sur ce geste."
    ],
    cutAuthor: [
      "Prévisible, mon cher.",
      "On est au Club, ici.",
      "Un peu de tenue, voyons.",
      "Leçon numéro une.",
      "C'était trop tentant."
    ],
    bigTrickWin: [
      "Admirez le travail.",
      "Du grand art, tout simple.",
      "La classe ne s'improvise.",
      "Quelle maîtrise, n'est-ce ?",
      "C'était écrit d'avance."
    ],
    partnerNice: [
      "Pas mal, pour un début.",
      "Enfin un coup élégant.",
      "Je valide ce pli.",
      "Très présentable, bravo."
    ],
    chuteWin: [
      "Quelle imprudence, hélas.",
      "La punition s'imposait.",
      "Il faut savoir passer.",
      "La chute était évidente."
    ],
    chuteLose: [
      "Un pur accident de jeu.",
      "Les cartes m'ont trahi.",
      "Je refuse de commenter.",
      "Un léger contretemps."
    ],
    capot: [
      "Un capot d'une élégance.",
      "Le grand chelem du Club.",
      "Sans la moindre bavure.",
      "Exquis. Simplement exquis."
    ]
  },

  raleur: {
    cutVictim: [
      "Non mais c'est pas vrai !",
      "Toujours sur moi !",
      "Mon pauvre As…",
      "Quel vol manifeste !",
      "On n'est jamais tranquille !"
    ],
    cutAuthor: [
      "Ah, quand même !",
      "Pour une fois que j'ai !",
      "C'est pas trop tôt !",
      "Bien fait pour ce coup !"
    ],
    bigTrickWin: [
      "Ça rattrape un peu !",
      "Enfin des points chez nous !",
      "Fallait bien que ça tourne.",
      "On ne se laisse pas faire !"
    ],
    partnerNice: [
      "Ah, merci partenaire !",
      "Ça fait du bien ça !",
      "Ouf, bien joué !",
      "Tu sauves la mène !"
    ],
    chuteWin: [
      "Fallait pas rêver non plus !",
      "Dedans ! Bien fait !",
      "On l'a pas volée celle-là !",
      "Et voilà le travail !"
    ],
    chuteLose: [
      "On n'a pas de jeu !",
      "Quelle poisse incroyable…",
      "C'est truqué ces cartes !",
      "Jamais vu ça !"
    ],
    capot: [
      "Un capot ? Ben dis donc !",
      "Là, c'est le pompon !",
      "On a tout ramassé !",
      "Incroyable cette donne !"
    ]
  },

  sympa: {
    cutVictim: [
      "Bien coupé, bravo !",
      "Bien joué à vous !",
      "Ah, joli coup adverse !",
      "Ça fait partie du jeu !"
    ],
    cutAuthor: [
      "Oups, désolé !",
      "Bien obligé de couper !",
      "Pardon pour l'As !",
      "Un petit coup d'atout !"
    ],
    bigTrickWin: [
      "Quelle belle carte !",
      "Joli pli pour nous !",
      "On assure la boutique !",
      "Ça fait plaisir !"
    ],
    partnerNice: [
      "Bien joué partenaire !",
      "Bravo, bien vu !",
      "Superbe pli !",
      "On forme un bon duo !"
    ],
    chuteWin: [
      "Belle défense d'équipe !",
      "C'était serré, bien joué !",
      "On a tenu bon !",
      "Joli retournement !"
    ],
    chuteLose: [
      "Pas grave, on continue !",
      "On se rattrapera !",
      "Bien défendu à vous !",
      "À la prochaine donne !"
    ],
    capot: [
      "Quel superbe capot !",
      "Quelle belle partie !",
      "Bravo à tout le monde !",
      "Tous les plis, chapeau !"
    ]
  },

  discret: {
    cutVictim: [
      "Dommage.",
      "Bien joué.",
      "Tant pis."
    ],
    cutAuthor: [
      "Bien vu.",
      "Coupé.",
      "Pardon."
    ],
    bigTrickWin: [
      "Joli.",
      "Bon pli.",
      "Bien pris."
    ],
    partnerNice: [
      "Bien joué.",
      "Joli.",
      "Bien vu."
    ],
    chuteWin: [
      "Dedans.",
      "Bien défendu.",
      "C'est fait."
    ],
    chuteLose: [
      "Dommage.",
      "Trop court.",
      "Bien joué."
    ],
    capot: [
      "Capot.",
      "Chapeau.",
      "Impressionnant."
    ]
  }
};

const BANTER_RECENT_MAX = 6;
let recentBanterLines = [];

function pickBanterLine(tone, situation) {
  const bank = BANTER_LINES[tone] || BANTER_LINES.sympa;
  const list = bank[situation];
  if (!Array.isArray(list) || list.length === 0) return null;
  const candidates = list.filter(line => !recentBanterLines.includes(line));
  const pool = candidates.length > 0 ? candidates : list;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  recentBanterLines.push(chosen);
  if (recentBanterLines.length > BANTER_RECENT_MAX) {
    recentBanterLines.shift();
  }
  return chosen;
}
