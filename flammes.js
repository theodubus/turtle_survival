// Joue le souffle de feu d'un Bowser par son nom (ADR-0010). Une flamme n'est
// pas une suite d'images : ce sont des boules, crachées l'une après l'autre,
// qui grossissent, changent de couleur et s'effacent en s'éloignant de la
// gueule. assets/flammes a leurs images, et une table : `souffles`, le réglage
// de chacun, `gueules`, d'où il sort, et `geysers`, ceux qui sortent du sol par
// à-coups.
//   const flammes = await chargerPersonnage('assets/flammes');
//   const souffle = { nom: 'bowser_feu', serie: 'bd', duree: 1900, graine: 7 };
//   dessinerSouffles(ctx, flammes, [{ ...souffle, temps: now() - debut, x, y }]);
// serie est sa direction, ou `aspire_g` et `aspire_d` quand Dark Bowser crache
// ce qu'il a aspiré. (x, y) est le point au sol de Bowser, celui
// d'animations.js. Quand `gueuleDe` dit `derriere`, il cache sa gueule : les
// flammes se dessinent avant lui.

const AXES = { d: 0, bd: 45, b: 90, bg: 135, g: 180, hg: 225, h: 270, hd: 315 }; // degrés, l'axe y vers le bas
const IMAGE = 1000 / 60; // ms : une image du jeu
const TOURS = 24; // une boule est tournée d'un multiple de 360 / 24 degrés

// Le n-ième nombre au hasard d'une graine, de 0 à 1, toujours le même : une
// boule garde son angle d'une image à l'autre sans que rien ne la retienne
// (mulberry32, dont l'état n'est qu'un compteur). jets.js s'en sert aussi.
export function hasard(graine, n) {
    const a = (graine + Math.imul(n + 1, 0x6d2b79f5)) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
}

// La valeur d'une table [[px, valeur], …] en px, entre ses deux points voisins.
function selon(table, px) {
    const i = table.findIndex(([p]) => p >= px);
    if (i < 0) return table[table.length - 1][1];
    if (i === 0) return table[0][1];
    const [[p0, v0], [p1, v1]] = [table[i - 1], table[i]];
    return v0 + ((v1 - v0) * (px - p0)) / (p1 - p0);
}

function souffleDe(flammes, nom) {
    const souffle = flammes.souffles[nom];
    if (!souffle) throw new Error(`pas de souffle ${nom} : ${Object.keys(flammes.souffles).join(', ')}`);
    return souffle;
}

// D'où sort un souffle : (x, y), compté depuis le point au sol de Bowser, et
// s'il passe derrière lui.
export function gueuleDe(flammes, nom, serie) {
    const { departs, derriere } = flammes.gueules[souffleDe(flammes, nom).gueule];
    if (!departs[serie]) throw new Error(`${nom} n'a pas de série ${serie} : ${Object.keys(departs).join(', ')}`);
    const [x, y] = departs[serie];
    return { x, y, derriere: derriere.includes(serie) };
}

// Le temps de l'animation du corps, `souffle_de_feu`, ou, quand Dark Bowser
// flotte, `souffle_de_feu_en_flottant`, et celui du feu, à temps ms du début,
// quand il souffle duree ms : la gueule grande ouverte se tient aussi longtemps
// que le feu sort, ses dernières poses en boucle, puis se referme. Le feu est
// négatif tant qu'elle s'ouvre.
export function momentDuSouffle(flammes, nom, { serie, temps, duree }) {
    const { gueule } = souffleDe(flammes, nom);
    const ouverte = flammes.gueules[gueule].ouverte?.[serie];
    if (!ouverte) throw new Error(`${nom}, ${serie} : l'animation de ${gueule} n'est pas dans assets/`);
    const [debut, fin, tour] = ouverte;
    const feu = temps - debut;
    if (feu >= duree) return { corps: fin + feu - duree, feu };
    return { corps: temps < fin ? temps : fin - tour + ((temps - fin) % tour), feu };
}

// Les boules d'un souffle à un instant, en ms depuis la première, la plus
// vieille d'abord : { image, dx, dy }, l'image et son coin compté du milieu de
// la boule ; (x, y), ce milieu, compté depuis le point au sol ; age, de 0 à 1 ;
// echelle, angle en radians, et opacite. fini : plus rien ne vole. Il souffle
// duree ms ; portee, plus courte, l'arrête où il rencontre quelque chose, tout
// le souffle s'y resserrant. graine change le hasard d'un souffle à l'autre.
// Une boule qui ne se verrait que sur une gueule qui se referme ne naît pas.
export function souffleA(flammes, nom, { serie, temps, duree = Infinity, portee, graine = 0, tirage = hasard }) {
    const s = souffleDe(flammes, nom);
    const depart = gueuleDe(flammes, nom, serie);
    const axe = (AXES[serie.split('_').pop()] * Math.PI) / 180;
    const loin = portee ?? s.portee;
    const [vie, pas] = [(1000 * loin) / s.vitesse, 1000 / s.cadence];
    const derniere = Math.floor(Math.min(temps, duree - IMAGE) / pas + 1e-9);
    const boules = [];
    for (let n = Math.max(0, Math.floor((temps - vie) / pas + 1e-9) + 1); n <= derniere; n++) {
        const age = Math.max(0, temps - n * pas) / vie;
        const [ecart, tour, taille] = [0, 1, 2].map((k) => tirage(graine, 3 * n + k));
        // les premières s'écartent peu : tirée à l'opposé des suivantes, la première partait toute seule de son côté
        const vers = axe + s.ecart * Math.min(1, s.ouvre ? n / s.ouvre : 1) * (2 * ecart - 1);
        const vole = loin * (s.frein ? (1 - Math.exp(-s.frein * age)) / (1 - Math.exp(-s.frein)) : age);
        const px = age * s.etendue;
        const [, image, dx, dy] = s.etapes.filter(([p]) => px >= p).pop();
        boules.push({
            image, dx, dy, age,
            x: depart.x + Math.cos(vers) * vole,
            y: depart.y + Math.sin(vers) * vole - s.monte * age * age,
            echelle: selon(s.echelles, px) * (s.tailles[0] + (s.tailles[1] - s.tailles[0]) * taille),
            angle: (-2 * Math.PI * Math.floor(tour * TOURS)) / TOURS,
            opacite: selon(s.opacites, px),
        });
    }
    return { boules, fini: temps >= Math.floor((duree - IMAGE) / pas + 1e-9) * pas + vie };
}

// Dessine des boules, [{ boule, x, y, echelle }], dans l'ordre : boule, une de
// souffleA ou de geyserA, et (x, y), le point d'où elles se comptent.
function dessinerBoules(ctx, flammes, boules) {
    for (const { boule: b, x, y, echelle } of boules) {
        const [sx, sy, largeur, hauteur] = flammes.images[b.image];
        ctx.save();
        ctx.globalAlpha *= b.opacite;
        ctx.translate(x + b.x * echelle, y + b.y * echelle);
        ctx.rotate(b.angle);
        ctx.scale(b.echelle * echelle, b.echelle * echelle);
        ctx.drawImage(flammes.feuille, sx, sy, largeur, hauteur, b.dx, b.dy, largeur, hauteur);
        ctx.restore();
    }
}

// Dessine des souffles, chacun { nom, serie, temps, x, y, echelle } et ce que
// prend souffleA ; rend vrai quand tous sont finis. Ensemble, comme au duel,
// leurs boules les plus vieilles passent derrière : la fumée de l'un ne cache
// pas le feu de l'autre.
export function dessinerSouffles(ctx, flammes, souffles) {
    const vus = souffles.map(({ nom, x, y, echelle = 1, ...quand }) => ({ x, y, echelle, ...souffleA(flammes, nom, quand) }));
    const boules = vus.flatMap(({ boules: siennes, ...ou }) => siennes.map((boule) => ({ boule, ...ou })));
    dessinerBoules(ctx, flammes, boules.sort((u, v) => v.boule.age - u.boule.age));
    return vus.every(({ fini }) => fini);
}

function geyserDe(flammes, nom) {
    const geyser = flammes.geysers?.[nom];
    if (!geyser) throw new Error(`pas de geyser ${nom} : ${Object.keys(flammes.geysers ?? {}).join(', ')}`);
    return geyser;
}

// Un geyser à un instant, en ms depuis qu'il a craché une première fois : son
// feu, un souffle vers le haut, sort `feu` ms, puis il se tait `repos` ms, et
// recommence, d'un autre hasard chaque fois. Avant, il crachait déjà. Rend ses
// boules, comptées depuis le milieu du trou, la plus vieille d'abord, et
// crache : le feu sort, on ne passe pas.
export function geyserA(flammes, nom, { temps, graine = 0 }) {
    const { souffle, serie, feu, repos } = geyserDe(flammes, nom);
    const fois = Math.floor(temps / (feu + repos));
    const reste = temps - fois * (feu + repos);
    const gueule = gueuleDe(flammes, souffle, serie);
    const { boules } = souffleA(flammes, souffle, { serie, temps: reste, duree: feu, graine: graine + fois });
    return { boules: boules.map((b) => ({ ...b, x: b.x - gueule.x, y: b.y - gueule.y })), crache: reste < feu };
}

// Dessine le trou d'un geyser, son milieu en (x, y) : au sol, sous tout ce qui
// passe dessus.
export function dessinerTrou(ctx, flammes, nom, { x, y, echelle = 1 }) {
    const [image, dx, dy] = geyserDe(flammes, nom).trou;
    const [sx, sy, largeur, hauteur] = flammes.images[image];
    ctx.drawImage(flammes.feuille, sx, sy, largeur, hauteur, x + dx * echelle, y + dy * echelle, largeur * echelle, hauteur * echelle);
}

// Dessine le feu d'un geyser, son trou en (x, y) ; rend vrai tant qu'il crache.
export function dessinerGeyser(ctx, flammes, nom, { temps, x, y, echelle = 1, graine }) {
    const { boules, crache } = geyserA(flammes, nom, { temps, graine });
    dessinerBoules(ctx, flammes, boules.map((boule) => ({ boule, x, y, echelle })));
    return crache;
}
