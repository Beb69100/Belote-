/* ============================================================================
   RÉPLIQUES DES JOUEURS ("VANNES DE COMPTOIR")
   5 tempéraments × 7 situations. Phrases courtes (≤ 38 caractères).
   ============================================================================ */
const BANTER_LINES = {
  chambreur: {
    cutVictim: [
      "Aïe, mes points en fumée !",
      "Voleur de grand chemin !",
      "T'as pas honte, chef ?",
      "Celle-là, elle pique !",
      "Bien joué, filou !",
      "Adieu les jolis points !",
      "Aïe, le coup de massue !",
      "Tu me la paieras, copain !",
      "C'est du racket, ça !",
      "Oh, le joli hold-up !",
      "Rendez mes points, voyons !"
    ],
    cutAuthor: [
      "Et boum, dans la musette !",
      "Merci pour les points, chef !",
      "Couic, merci du cadeau !",
      "Bien tenté, copain !",
      "Hop, confisqué !",
      "Un petit coup de ciseaux !",
      "Cadeau de la maison !",
      "Je ramasse le colis !",
      "Fallait pas laisser traîner !",
      "Pardon, c'était trop beau !",
      "Pli emballé, pesé !"
    ],
    bigTrickWin: [
      "Et boum, belle récolte !",
      "C'est pour bibi !",
      "T'as oublié tes lunettes ?",
      "Dans la besace !",
      "On prend les gros points !",
      "Belle brouette de points !",
      "Ça, c'est du costaud !",
      "Le jackpot du comptoir !",
      "On fait le plein, hop !",
      "Et un gros pli au chaud !",
      "Faites place, je ramasse !"
    ],
    partnerNice: [
      "Bravo chef, joli coup !",
      "La classe, partenaire !",
      "Bien vu l'artiste !",
      "Ça c'est mon équipier !",
      "Un vrai magicien !",
      "Chapeau bas, l'ami !",
      "Bien envoyé, patron !",
      "On est chauds ce soir !",
      "Joli tour de main !",
      "Quel flair, partenaire !",
      "On forme un sacré duo !"
    ],
    chuteWin: [
      "Allez, dedans les amis !",
      "La tournée est pour vous !",
      "C'était un poil court !",
      "Chute maison !",
      "Au tapis, les rêveurs !",
      "Un peu trop gourmands !",
      "Retour à la buvette !",
      "On ferme la boutique !",
      "C'est passé à côté, hop !",
      "Pas cette fois, les copains !",
      "Et une chute, une !"
    ],
    chuteLose: [
      "Oups, un poil ambitieux !",
      "On met ça sur le café !",
      "C'est pour la rigolade !",
      "La prochaine est bonne !",
      "J'ai eu les yeux trop gros !",
      "Ça passe ou ça casse !",
      "On vous laisse espérer !",
      "La tournée est pour moi !",
      "Bon, j'avoue, c'était osé.",
      "Petit souci de calcul !",
      "Je reviens plus fort !"
    ],
    capot: [
      "Capot ! Et la tournée !",
      "Tous les plis, nickel !",
      "On rentre à la maison !",
      "Fanny au comptoir !",
      "Nettoyage de printemps !",
      "Huit sur huit, tranquille !",
      "Pas une miette laissée !",
      "Direction le bar !",
      "Ça mérite l'apéritif !",
      "Quelle razzia, mes amis !",
      "On remballe le tapis !"
    ]
  },

  hautain: {
    cutVictim: [
      "Quelle faute de goût…",
      "D'une vulgarité rare.",
      "Un procédé discutable.",
      "Très fin, vraiment…",
      "Passons sur ce geste.",
      "Quel manque de tact.",
      "Peu élégant, mon cher.",
      "Mes points, quel gâchis…",
      "Une approche fort brutale.",
      "Je feins de ne pas voir.",
      "On perd le sens du jeu."
    ],
    cutAuthor: [
      "Prévisible, mon cher.",
      "On est au Club, ici.",
      "Un peu de tenue, voyons.",
      "Leçon numéro une.",
      "C'était trop tentant.",
      "Merci pour cette offrande.",
      "Un geste d'école, simple.",
      "Je cueille ce cadeau.",
      "Il fallait l'anticiper.",
      "D'une facilité déconcertante.",
      "Quel dommage pour vous."
    ],
    bigTrickWin: [
      "Admirez le travail.",
      "Du grand art, tout simple.",
      "La classe ne s'improvise pas.",
      "Quelle maîtrise, admirez !",
      "C'était écrit d'avance.",
      "Une démonstration limpide.",
      "Le talent parle toujours.",
      "Propre et sans effort.",
      "Un modèle du genre.",
      "Je prends, naturellement.",
      "C'est ainsi qu'on joue."
    ],
    partnerNice: [
      "Pas mal, pour un début.",
      "Enfin un coup élégant.",
      "Je valide ce pli.",
      "Très présentable, bravo.",
      "Vous progressez vite.",
      "Joli geste, mon cher.",
      "Digne de notre table.",
      "Une belle inspiration.",
      "Voilà qui est mieux.",
      "Fort bien exécuté.",
      "Je salue cette finesse."
    ],
    chuteWin: [
      "Quelle imprudence, hélas.",
      "La punition s'imposait.",
      "Il faut savoir passer.",
      "La chute était évidente.",
      "Un excès de confiance.",
      "Le Club ne pardonne pas.",
      "Cruel, mais mérité.",
      "C'était joué d'avance.",
      "On ne défie pas le sort.",
      "Un peu de modestie, voyons.",
      "L'audace a ses limites."
    ],
    chuteLose: [
      "Un pur accident de jeu.",
      "Les cartes m'ont trahi.",
      "Je refuse de commenter.",
      "Un léger contretemps.",
      "La chance est si vulgaire.",
      "Une donne sans intérêt.",
      "Ce détail est mineur.",
      "Passons à la suite.",
      "Mon plan était trop subtil.",
      "Un incident isolé.",
      "Je garde la tête haute."
    ],
    capot: [
      "Un capot tout en élégance.",
      "Le grand chelem du Club.",
      "Sans la moindre bavure.",
      "Exquis. Simplement exquis.",
      "La perfection incarnée.",
      "Huit plis, sans trembler.",
      "Un récital magistral.",
      "Digne des archives du Club.",
      "Tout simplement royal.",
      "Une leçon magistrale.",
      "Que dire de plus ? Bravo."
    ]
  },

  raleur: {
    cutVictim: [
      "Non mais c'est pas vrai !",
      "Toujours sur moi !",
      "Mes pauvres points…",
      "Quel vol manifeste !",
      "On n'est jamais tranquille !",
      "C'est un scandale, ça !",
      "Mais laissez-moi jouer !",
      "Encore une coupe, pff !",
      "Décidément, j'ai la poisse !",
      "C'est pas croyable !",
      "On me pique tout, ici !"
    ],
    cutAuthor: [
      "Ah, quand même !",
      "Pour une fois que je coupe !",
      "C'est pas trop tôt !",
      "Bien fait pour ce coup !",
      "Ah, ça fait du bien !",
      "Fallait pas me tenter !",
      "Un peu de justice, enfin !",
      "Je prends, na !",
      "À mon tour de couper !",
      "Merci bien, c'est mérité !",
      "Voilà qui me console !"
    ],
    bigTrickWin: [
      "Ça rattrape un peu !",
      "Enfin des points chez nous !",
      "Fallait bien que ça tourne.",
      "On ne se laisse pas faire !",
      "C'est pas volé, ça !",
      "On remonte un peu la pente !",
      "Un vrai pli, enfin !",
      "Ça me remet de bonne humeur.",
      "Il était temps !",
      "On prend tout ce qui passe !",
      "C'est déjà ça de pris !"
    ],
    partnerNice: [
      "Ah, merci partenaire !",
      "Ça fait du bien ça !",
      "Ouf, bien joué !",
      "Tu sauves la mène !",
      "Enfin un beau pli !",
      "Bravo, continue comme ça !",
      "Heureusement que t'es là !",
      "Ça nous sauve la mise !",
      "Merci, j'en avais besoin !",
      "Joli, ça soulage !",
      "Nickel, tu gères !"
    ],
    chuteWin: [
      "Fallait pas rêver non plus !",
      "Dedans ! Bien fait !",
      "On l'a pas volée celle-là !",
      "Et voilà le travail !",
      "Trop gourmands, pardi !",
      "Justice est rendue !",
      "Ça leur apprendra !",
      "On ne passe pas, ici !",
      "Bien défendu, nom d'un chien !",
      "Et hop, au tapis !",
      "Faut mériter son contrat !"
    ],
    chuteLose: [
      "On n'a pas de jeu !",
      "Quelle poisse incroyable…",
      "C'est truqué ces cartes !",
      "Jamais vu ça !",
      "Toujours pareil avec moi !",
      "Je vais changer de chaise !",
      "Même pas de chance…",
      "C'est la faute du donneur !",
      "Quel mauvais tirage !",
      "J'y crois pas une seconde !",
      "Pas mon jour, décidément !"
    ],
    capot: [
      "Un capot ? Ben dis donc !",
      "Là, c'est le pompon !",
      "On a tout ramassé !",
      "Incroyable cette donne !",
      "J'en reviens pas !",
      "Huit plis, sans rire ?",
      "C'est rare, profitons-en !",
      "On met ça dans le journal !",
      "Quelle drôle de mène !",
      "Fallait le voir pour croire !",
      "On a fait le ménage !"
    ]
  },

  sympa: {
    cutVictim: [
      "Bien coupé, bravo !",
      "Bien joué à vous !",
      "Ah, joli coup adverse !",
      "Ça fait partie du jeu !",
      "Belle coupe, chapeau !",
      "Vous avez l'œil, bravo !",
      "Tant pis, bien joué !",
      "Bien vu de votre côté !",
      "Joli réflexe d'atout !",
      "Beau coup de défense !",
      "Chapeau pour la coupe !"
    ],
    cutAuthor: [
      "Oups, désolé !",
      "Bien obligé de couper !",
      "Pardon pour vos points !",
      "Un petit coup d'atout !",
      "Sans rancune, promis !",
      "Le jeu le demandait !",
      "Désolé pour le cadeau !",
      "Je profite de l'occasion !",
      "C'était tentant, pardon !",
      "La belote est taquine !",
      "Merci quand même !"
    ],
    bigTrickWin: [
      "Quelle belle carte !",
      "Joli pli pour nous !",
      "On assure la boutique !",
      "Ça fait plaisir !",
      "Un très bon pli !",
      "Chouette récolte !",
      "On garde le sourire !",
      "Belle moisson de points !",
      "Bien tombé pour nous !",
      "Voilà un pli solide !",
      "On avance tranquillement !"
    ],
    partnerNice: [
      "Bien joué partenaire !",
      "Bravo, bien vu !",
      "Superbe pli !",
      "On forme un bon duo !",
      "Merci pour ce beau coup !",
      "Quelle belle entente !",
      "Très joli, bravo !",
      "On joue bien ensemble !",
      "Bien mené, équipier !",
      "Magnifique, continue !",
      "Top, quel bon coup !"
    ],
    chuteWin: [
      "Belle défense d'équipe !",
      "C'était serré, bien joué !",
      "On a tenu bon !",
      "Joli retournement !",
      "Bravo à nous deux !",
      "Belle partie, vraiment !",
      "On s'est bien battus !",
      "Beau travail ensemble !",
      "Bien joué en défense !",
      "Quelle belle remontée !",
      "C'était tout juste !"
    ],
    chuteLose: [
      "Pas grave, on continue !",
      "On se rattrapera !",
      "Bien défendu à vous !",
      "À la prochaine donne !",
      "Bravo pour votre défense !",
      "On garde le moral !",
      "Bien joué, rien à dire !",
      "On fera mieux après !",
      "C'est le jeu, bravo !",
      "Toujours un plaisir !",
      "Bien tenté quand même !"
    ],
    capot: [
      "Quel superbe capot !",
      "Quelle belle partie !",
      "Bravo à tout le monde !",
      "Tous les plis, chapeau !",
      "Quel moment mémorable !",
      "Chapeau bas pour la mène !",
      "On s'en souviendra !",
      "Magnifique donne !",
      "Bravo pour ce bel effort !",
      "Quelle réussite, bravo !",
      "Félicitations à l'équipe !"
    ]
  },

  discret: {
    cutVictim: [
      "Dommage.",
      "Bien joué.",
      "Tant pis.",
      "Bien coupé.",
      "Joli coup.",
      "Soit."
    ],
    cutAuthor: [
      "Bien vu.",
      "Coupé.",
      "Pardon.",
      "Je prends.",
      "Opportun.",
      "Merci."
    ],
    bigTrickWin: [
      "Joli.",
      "Bon pli.",
      "Bien pris.",
      "Solide.",
      "Utile.",
      "Bien."
    ],
    partnerNice: [
      "Bien joué.",
      "Joli.",
      "Bien vu.",
      "Bravo.",
      "Merci.",
      "Parfait."
    ],
    chuteWin: [
      "Dedans.",
      "Bien défendu.",
      "C'est fait.",
      "Suffisant.",
      "Tenu.",
      "Bien."
    ],
    chuteLose: [
      "Dommage.",
      "Trop court.",
      "Bien joué.",
      "Raté.",
      "Tant pis.",
      "À suivre."
    ],
    capot: [
      "Capot.",
      "Chapeau.",
      "Impressionnant.",
      "Bravo.",
      "Impeccable.",
      "Huit plis."
    ]
  }
};

const BANTER_RECENT_MAX = 12;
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
