// Les frames créées de la planche 7 (T-0059, T-0060, ADR-0008) : la grosse brique sans son
// herbe, la casse des blocs de brique et l'activation du bloc « ? », que la planche ne dessine
// pas. Tout vient des frames que la recette extrait : les blocs, leurs débris (un éclat, un
// morceau), le bloc « ? » et sa version vide, marron ; aucune couleur n'est ajoutée.
//
// La grosse brique sans herbe (D-0095) : la planche dessine une touffe d'herbe sur sa dernière
// rangée de briques. Ses lignes du haut jusqu'au joint au-dessus de cette rangée restent ;
// la rangée se refait par la rangée de même appareil deux rangées plus haut (sans son joint),
// et le bord du bas par celui du haut, retourné, ses coins arrondis compris (SANS_HERBE).
//
// La casse (D-0094, D-0095, D-0097), pensée pour 40 ms par image :
// 1. le bloc entier ;
// 2. il tremble, d'un pixel à droite puis à gauche (`tremble`) ;
// 3. il disparaît : ses débris, l'éclat et le morceau de la planche, retournés ou non, sont
//    posés sur sa surface (`debris`), en désordre, puis volent en paraboles. Chacun part avec sa
//    vitesse de côté (`vx`) et vers le haut (`vz`), en pixels par image, retombe sur sa ligne de
//    sol (`sol`, le bas du débris posé : plus haut quand il tombe derrière le bloc, plus bas
//    devant), rebondit une fois, plus bas et plus lentement (REBOND, FREIN), se pose (POSE
//    images), puis s'efface, sans clignoter : chacun quand son temps est fini ;
// 4. la dernière frame garde ce qui reste au sol : rien, l'herbe partant avec la brique
//    (`herbe` : la ligne sous laquelle les pixels verts du bloc resteraient ; null, aucun).
// Peu de débris, ni alignés ni en miroir l'un de l'autre, chacun son départ, sa vitesse et son
// sol (D-0097). Les positions sont en pixels du bloc, son coin haut gauche en (0, 0). Le cadre
// contient tout le vol ; il est centré en largeur sur le milieu du bloc, qui garde sa place
// d'une frame à l'autre : la première frame est le bloc, que le jeu remplace par sa casse sans
// qu'il bouge.
//
// L'activation, pensée pour 40 ms par image : le bloc « ? » frappé saute (SAUT, sa hauteur à
// chaque image), devient marron en haut de son saut (DEVIENT_VIDE), puis retombe à sa place.

// La grosse brique sans herbe : ses lignes [0, garde) restent, les lignes [copie[0], copie[1])
// refont la dernière rangée, puis le bord du haut, retourné, ferme le bas.
export const SANS_HERBE = { garde: 73, copie: [57, 64], bord: 2 };

export const G = 0.9; // la pesanteur, en pixels par image²
export const REBOND = 0.35; // la vitesse vers le haut gardée au rebond
export const FREIN = 0.5; // la vitesse de côté gardée au rebond
export const POSE = 5; // les images où le débris posé reste, avant de s'effacer

// Les débris du gros bloc, avec ou sans herbe : trois morceaux, deux éclats.
const DEBRIS_GROS = [
    { sorte: 'morceau', miroir: false, x: 18, y: 22, sol: 70, vx: -2.3, vz: 6.2 },
    { sorte: 'morceau', miroir: true, x: 45, y: 40, sol: 90, vx: 1.6, vz: 4.4 },
    { sorte: 'morceau', miroir: false, x: 30, y: 64, sol: 93, vx: -0.7, vz: 2.6 },
    { sorte: 'eclat', miroir: true, x: 50, y: 14, sol: 62, vx: 2.9, vz: 7.4 },
    { sorte: 'eclat', miroir: false, x: 12, y: 54, sol: 84, vx: -3.1, vz: 3.6 },
];

export const CASSES = [
    {
        nom: 'bloc_brique_gros_casse',
        bloc: 'bloc_brique_gros',
        eclat: 'bloc_brique_gros_eclat',
        morceau: 'bloc_brique_gros_morceau',
        herbe: null,
        tremble: [1, -1],
        debris: DEBRIS_GROS,
    },
    {
        nom: 'bloc_brique_gros_sans_herbe_casse',
        bloc: 'bloc_brique_gros_sans_herbe',
        eclat: 'bloc_brique_gros_eclat',
        morceau: 'bloc_brique_gros_morceau',
        herbe: null,
        tremble: [1, -1],
        debris: DEBRIS_GROS,
    },
    {
        nom: 'bloc_brique_petit_casse',
        bloc: 'bloc_brique_petit',
        eclat: 'bloc_brique_petit_eclat',
        morceau: 'bloc_brique_petit_morceau',
        herbe: null,
        tremble: [1, -1],
        debris: [
            { sorte: 'morceau', miroir: false, x: 11, y: 14, sol: 42, vx: -1.9, vz: 4.9 },
            { sorte: 'morceau', miroir: true, x: 24, y: 30, sol: 55, vx: 1.3, vz: 3.1 },
            { sorte: 'eclat', miroir: true, x: 25, y: 8, sol: 35, vx: 2.2, vz: 5.8 },
            { sorte: 'eclat', miroir: false, x: 9, y: 38, sol: 57, vx: -1.1, vz: 2.2 },
        ],
    },
];

export const SAUT = [0, 4, 7, 9, 10, 10, 9, 7, 4, 0];
export const DEVIENT_VIDE = 4;

// --- Les images : { largeur, hauteur, pixels }, comme l'outil.
const vide = (largeur, hauteur) => ({ largeur, hauteur, pixels: new Uint8Array(largeur * hauteur * 4) });

function miroir(im) {
    const m = vide(im.largeur, im.hauteur);
    for (let y = 0; y < im.hauteur; y++) {
        for (let x = 0; x < im.largeur; x++) {
            const o = (y * im.largeur + x) * 4;
            m.pixels.set(im.pixels.subarray(o, o + 4), (y * im.largeur + im.largeur - 1 - x) * 4);
        }
    }
    return m;
}

// Pose `p` sur `im`, son coin haut gauche en (x, y) ; les pixels transparents de `p` laissent
// ceux de `im`.
function colle(im, p, x, y) {
    for (let l = 0; l < p.hauteur; l++) {
        for (let c = 0; c < p.largeur; c++) {
            const o = (l * p.largeur + c) * 4;
            if (p.pixels[o + 3] === 0) continue;
            const [px, py] = [x + c, y + l];
            if (px < 0 || py < 0 || px >= im.largeur || py >= im.hauteur) throw new Error(`un pixel sort du cadre en (${px}, ${py})`);
            im.pixels.set(p.pixels.subarray(o, o + 4), (py * im.largeur + px) * 4);
        }
    }
}

// La grosse brique sans herbe (SANS_HERBE) : les lignes gardées, la rangée copiée, le bord du
// haut retourné.
export function sansHerbe(bloc) {
    const { garde, copie, bord } = SANS_HERBE;
    const rangee = copie[1] - copie[0]; // la rangée, sans le joint qui la suit
    const hauteur = garde + rangee + 1;
    const ligne = (y) => bloc.pixels.subarray(y * bloc.largeur * 4, (y + 1) * bloc.largeur * 4);
    const im = vide(bloc.largeur, hauteur);
    for (let y = 0; y < garde; y++) im.pixels.set(ligne(y), y * bloc.largeur * 4);
    for (let k = 0; k < rangee; k++) im.pixels.set(ligne(copie[0] + k), (garde + k) * bloc.largeur * 4);
    // le bord du bas : la première ligne du haut, retournée, entière ; sous elle, les suivantes
    // seulement dans les `bord` colonnes de chaque côté, où le coin s'arrondit
    for (let k = 0; k < bord; k++) {
        const y = hauteur - 1 - k;
        for (let x = 0; x < bloc.largeur; x++) {
            if (k > 0 && x >= bord && x < bloc.largeur - bord) continue;
            const o = (k * bloc.largeur + x) * 4;
            im.pixels.set(bloc.pixels.subarray(o, o + 4), (y * bloc.largeur + x) * 4);
        }
    }
    return im;
}

// L'herbe du bloc : ses pixels verts (le vert au moins égal au rouge) sous la ligne `depuis`.
function herbeDu(bloc, depuis) {
    const h = vide(bloc.largeur, bloc.hauteur);
    for (let y = depuis; y < bloc.hauteur; y++) {
        for (let x = 0; x < bloc.largeur; x++) {
            const o = (y * bloc.largeur + x) * 4;
            const [r, g, , a] = bloc.pixels.subarray(o, o + 4);
            if (a !== 0 && g >= r) h.pixels.set(bloc.pixels.subarray(o, o + 4), o);
        }
    }
    return h;
}

// Où est le débris à l'image t de son vol (t = 0 : posé sur le bloc) : { x, y }, son coin haut
// gauche, ou null quand il s'est effacé.
export function vol(debris, largeur, hauteur, t) {
    const z0 = debris.sol - (debris.y + hauteur / 2);
    if (z0 < 0) throw new Error(`le débris en (${debris.x}, ${debris.y}) est déjà sous son sol ${debris.sol}`);
    const t1 = (debris.vz + Math.sqrt(debris.vz * debris.vz + 2 * G * z0)) / G;
    const v2 = -(debris.vz - G * t1) * REBOND;
    const t2 = (2 * v2) / G;
    let x;
    let z;
    if (t < t1) {
        x = debris.x + debris.vx * t;
        z = z0 + debris.vz * t - (G * t * t) / 2;
    } else if (t < t1 + t2) {
        const u = t - t1;
        x = debris.x + debris.vx * t1 + debris.vx * FREIN * u;
        z = v2 * u - (G * u * u) / 2;
    } else {
        if (t - Math.ceil(t1 + t2) >= POSE) return null;
        x = debris.x + debris.vx * t1 + debris.vx * FREIN * t2;
        z = 0;
    }
    return { x: Math.round(x - largeur / 2), y: Math.round(debris.sol - z - hauteur) };
}

// Les poses de chaque image de la casse, en pixels du bloc : [{ image, x, y }].
function posesDeLaCasse(casse, bloc, eclat, morceau) {
    const images = [[{ image: bloc, x: 0, y: 0 }], ...casse.tremble.map((dx) => [{ image: bloc, x: dx, y: 0 }])];
    const sprites = casse.debris.map((d) => {
        const im = d.sorte === 'eclat' ? eclat : morceau;
        return d.miroir ? miroir(im) : im;
    });
    // les débris de derrière d'abord, ceux de devant par-dessus
    const ordre = casse.debris.map((d, i) => i).sort((a, b) => casse.debris[a].sol - casse.debris[b].sol || a - b);
    const reste = casse.herbe === null ? [] : [{ image: herbeDu(bloc, casse.herbe), x: 0, y: 0 }];
    for (let t = 0; ; t++) {
        const poses = ordre.flatMap((i) => {
            const p = vol(casse.debris[i], sprites[i].largeur, sprites[i].hauteur, t);
            return p ? [{ image: sprites[i], x: p.x, y: p.y }] : [];
        });
        if (poses.length === 0) break;
        images.push([...reste, ...poses]);
    }
    images.push(reste);
    return images;
}

// Les images de la casse dans un cadre qui contient tout le vol, centré en largeur sur le
// milieu du bloc.
function casser(casse, bloc, eclat, morceau) {
    const images = posesDeLaCasse(casse, bloc, eclat, morceau);
    const toutes = images.flat();
    const milieu = bloc.largeur / 2;
    const gauche = Math.min(...toutes.map((p) => p.x));
    const droite = Math.max(...toutes.map((p) => p.x + p.image.largeur));
    const haut = Math.min(...toutes.map((p) => p.y));
    const bas = Math.max(...toutes.map((p) => p.y + p.image.hauteur));
    const demi = Math.ceil(Math.max(milieu - gauche, droite - milieu));
    const [ox, oy] = [demi - milieu, -haut];
    if (!Number.isInteger(ox)) throw new Error(`le bloc ${casse.bloc} n'a pas une largeur paire`);
    return images.map((poses, i) => {
        const im = vide(2 * demi, bas - haut);
        for (const p of poses) colle(im, p.image, p.x + ox, p.y + oy);
        return { nom: `${i + 1}.png`, image: im };
    });
}

// L'activation du bloc « ? » : il saute, devient marron en haut de son saut, retombe.
function activer(question, marron) {
    const haut = Math.max(...SAUT);
    return SAUT.map((h, i) => {
        const im = vide(question.largeur, question.hauteur + haut);
        colle(im, i < DEVIENT_VIDE ? question : marron, 0, haut - h);
        return { nom: `${i + 1}.png`, image: im };
    });
}

// `frames` : les frames que la recette extrait, par nom d'animation (ADR-0008).
export function creer(frames) {
    const une = (nom) => {
        const f = frames.get(nom);
        if (!f || f.length !== 1) throw new Error(`la création des blocs demande ${nom}, d'une frame`);
        return f[0].image;
    };
    const blocs = new Map([['bloc_brique_gros_sans_herbe', sansHerbe(une('bloc_brique_gros'))]]);
    const bloc = (nom) => blocs.get(nom) ?? une(nom);
    return [
        { nom: 'bloc_brique_gros_sans_herbe', frames: [{ nom: '1.png', image: blocs.get('bloc_brique_gros_sans_herbe') }] },
        ...CASSES.map((casse) => ({ nom: casse.nom, frames: casser(casse, bloc(casse.bloc), une(casse.eclat), une(casse.morceau)) })),
        { nom: 'bloc_question_active', frames: activer(une('bloc_question'), une('bloc_vide')) },
    ];
}
