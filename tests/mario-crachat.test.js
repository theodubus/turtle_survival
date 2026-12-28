// Le crachat de Mario, l'aperçu 31 (T-0114, T-0115) : la planche ne le montre
// que tout rond ; ses images où il lève les bras et se vide sont recomposées
// par sources/apercus/mario/crache.py. Ce que l'humain y a fait corriger se
// vérifie ici sur assets/mario, à la palette exacte de la planche.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { serieDe } from '../animations.js';
import { casesDuGif, imagesDeLaCase, lireGif } from '../outils/defauts.js';
import { extraireRecette, lirePng } from '../outils/planches.js';
import { RACINE, jouer, ouvrir } from './personnage.js';

const HUIT = ['h', 'hd', 'd', 'bd', 'b', 'bg', 'g', 'hg'];
const ROSE = ['hg', 'h', 'hd', 'g', 'd', 'bg', 'b', 'bd']; // les cases d'un aperçu
const APERCUS = join(RACINE, 'sources', 'apercus', 'mario');
const mario = ouvrir('mario');

// Les teintes de la planche, par ce qu'elles dessinent.
const teintes = (...hex) => new Set(hex);
const BLEUS = teintes(0x2941ff, 0x1029de, 0x0818ac, 0x000073);
const ROUGES = teintes(0xff2908, 0xde1800, 0xbd0000, 0x940029);
const MANCHES = teintes(0xff2908, 0xde1800, 0xbd0000); // sans le rouge sombre du bord
const CONTOUR = teintes(0x000000, 0x4a4a4a);
const GRIS = teintes(0xd5dede, 0xacbdbd, 0x8b9c9c); // l'ombre des gants : leur blanc la touche toujours, celui de l'eau jamais
const EAU_VIVE = teintes(0x62f6ff, 0x52c5ff, 0xb4ffff);
const EAU_BLEUE = teintes(...EAU_VIVE, 0x52949c);
const EAU = teintes(...EAU_BLEUE, 0xffffff);
const BRETELLES = teintes(0xffff00, 0xe6ac00, 0xd56a18, 0xf67b10, 0xff9c39, 0xb45a00, 0x8b4100);

// Une image sur une toile : le sol sous la ligne SOL - 1, le milieu de Mario
// entre les colonnes AXE - 1 et AXE ; un masque a un octet par pixel.
const [LARGE, HAUT, SOL, AXE] = [90, 60, 55, 45];
const BOTTES = 10; // px au-dessus du sol : plus haut, le ventre
const TOUS = Array.from({ length: LARGE * HAUT }, (_, o) => o);
const [X, Y] = [(o) => o % LARGE, (o) => Math.floor(o / LARGE)];

function toile(pixels) {
    const t = new Int32Array(LARGE * HAUT).fill(-1);
    for (const [x, y, couleur] of pixels) t[(SOL + y) * LARGE + AXE + x] = couleur;
    return t;
}
const masque = (garde) => Uint8Array.from(TOUS, (o) => (garde(o) ? 1 : 0));
const est = (t, couleurs) => masque((o) => couleurs.has(t[o]));
const vide = (t) => masque((o) => t[o] < 0);
const compte = (m) => m.reduce((n, v) => n + v, 0);
const a = (m, x, y) => x >= 0 && x < LARGE && y >= 0 && y < HAUT && m[y * LARGE + x] === 1;

// Les pixels de m et ceux qui les touchent, par un coin aussi si coins.
function voisins(m, coins = true) {
    return masque((o) => {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((coins || !dx || !dy) && a(m, X(o) + dx, Y(o) + dy)) return true;
        return false;
    });
}

// Ce qu'on atteint dans m depuis ses pixels de depart.
function remplir(m, depart, coins) {
    const vus = new Uint8Array(m.length);
    const file = depart.filter((o) => m[o]);
    for (const o of file) vus[o] = 1;
    while (file.length) {
        const o = file.pop();
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                const p = o + dy * LARGE + dx;
                if ((coins || !dx || !dy) && a(m, X(o) + dx, Y(o) + dy) && !vus[p]) {
                    vus[p] = 1;
                    file.push(p);
                }
            }
        }
    }
    return vus;
}

// Les taches de m, d'un seul tenant, coins compris, de haut en bas.
function taches(m) {
    const reste = Uint8Array.from(m);
    const sortie = [];
    for (const o of TOUS) {
        if (!reste[o]) continue;
        const tache = remplir(reste, [o], true);
        tache.forEach((v, p) => { if (v) reste[p] = 0; });
        sortie.push(tache);
    }
    return sortie;
}

// L'eau : les taches qui ont du bleu clair, ou qui touchent le vide sans être un gant.
function eauDe(t) {
    const [bleue, dehors, gris] = [est(t, EAU_BLEUE), vide(t), est(t, GRIS)];
    const jet = new Uint8Array(t.length);
    for (const tache of taches(est(t, EAU))) {
        const autour = voisins(tache);
        const touche = (m) => TOUS.some((o) => autour[o] && m[o]);
        if (TOUS.some((o) => tache[o] && bleue[o]) || (touche(dehors) && !touche(gris))) tache.forEach((v, o) => { if (v) jet[o] = 1; });
    }
    return jet;
}

// Le milieu de sa casquette, en px depuis le milieu de la toile.
function teteDe(t) {
    const rouges = TOUS.filter((o) => ROUGES.has(t[o]));
    const haut = Y(rouges[0]);
    const casquette = rouges.filter((o) => Y(o) < haut + 9);
    return casquette.reduce((n, o) => n + X(o), 0) / casquette.length - AXE;
}

// De face, le creux entre un bras et le ventre, en px : une ligne plus en
// retrait qu'une au-dessus, depuis le haut de la manche, et qu'une au-dessous.
function creuxDe(t) {
    const corps = taches(masque((o) => t[o] >= 0)).reduce((m, n) => (compte(n) > compte(m) ? n : m)); // sans les gouttes à part
    const [casquette] = taches(est(t, ROUGES));
    const bras = masque((o) => (ROUGES.has(t[o]) || GRIS.has(t[o])) && !casquette[o]);
    let creux = 0;
    for (const colonne of [(k) => AXE + k, (k) => AXE - 1 - k]) { // un côté, puis l'autre, vus du milieu vers dehors
        const bouts = (m, y, des) => Array.from({ length: AXE - des }, (_, k) => k + des).filter((k) => a(m, colonne(k), y));
        const haut = Array.from({ length: HAUT }, (_, y) => y).find((y) => bouts(bras, y, 7).length); // plus près du milieu, le col et le visage
        if (haut === undefined) continue; // l'eau les cache
        const bord = [];
        for (let y = haut; y < SOL - BOTTES; y++) bord.push(bouts(corps, y, 0).at(-1) ?? -1);
        bord.forEach((x, i) => { creux = Math.max(creux, Math.min(Math.max(...bord.slice(0, i + 1)), Math.max(...bord.slice(i))) - x); });
    }
    return creux;
}

// De face, un reste du bord des bras en travers du ventre : du rouge sombre entre deux bleus, sans manche juste au-dessus.
function filDe(t) {
    const [bleu, manche] = [est(t, BLEUS), est(t, MANCHES)];
    return TOUS.some((o) => t[o] === 0x940029 && a(bleu, X(o) - 1, Y(o)) && a(bleu, X(o) + 1, Y(o)) && !a(manche, X(o), Y(o) - 1));
}

// De face, le noir que les bras levés découvrent sous les épaules : ni un contour, il ne touche pas le vide, ni le tour d'un gant.
function aissellesDe(t) {
    const bleu = est(t, BLEUS);
    const epaules = Array.from({ length: HAUT }, (_, y) => y).find((y) => Array.from({ length: 12 }, (_, k) => a(bleu, AXE - 6 + k, y)).filter(Boolean).length >= 6) - 1;
    const [dehors, gants] = [voisins(vide(t)), voisins(est(t, GRIS), false)];
    return TOUS.filter((o) => CONTOUR.has(t[o]) && Y(o) >= epaules && Y(o) < SOL - BOTTES && !dehors[o] && !gants[o]).length;
}

// Les poses d'une direction, chacune sur sa toile, et où l'eau sort.
function crachat(serie) {
    const poses = jouer(mario, 'gros_crache', serie).map(({ debut, fin, pixels }) => ({ ms: fin - debut, pixels, t: toile(pixels) }));
    const mouillees = poses.flatMap(({ t }, i) => (t.some((c) => EAU_VIVE.has(c)) ? [i] : []));
    const [premiere, derniere] = [mouillees[0], mouillees.at(-1)];
    expect(mouillees, `${serie} : l'eau sort d'un trait`).toEqual(Array.from({ length: derniere - premiere + 1 }, (_, i) => premiere + i));
    return { poses, avant: poses.slice(0, premiere), jet: poses.slice(premiere, derniere + 1), apres: poses.slice(derniere + 1) };
}
const memeImage = (p, q) => p.t.every((c, o) => c === q.t[o]);
const differentes = (poses) => poses.filter((p, i) => poses.findIndex((q) => memeImage(p, q)) === i).length;
const pleins = (m) => TOUS.filter((o) => m[o]);

describe('Mario tout rond crache jusqu’à se vider (T-0115)', () => {
    it.each(HUIT)('%s : lève les bras par étapes, puis l’eau jaillit en grandissant, et dure plus que les six images de la planche', (serie) => {
        const { avant, jet } = crachat(serie);
        expect(differentes(avant), 'tout rond, puis trois gestes au moins').toBeGreaterThanOrEqual(4);
        const [petite, moyenne, entiere] = jet.map(({ t }) => compte(eauDe(t)));
        expect(petite).toBeLessThan(moyenne);
        expect(moyenne).toBeLessThan(entiere);
        expect(petite).toBeLessThanOrEqual(entiere / 2);
        expect(jet.reduce((ms, p) => ms + p.ms, 0)).toBeGreaterThan(6 * 80);
    });

    it.each(HUIT)('%s : son contour noir n’a pas un trou, comme sur la planche', (serie) => {
        crachat(serie).poses.forEach(({ t }, i) => {
            const eau = eauDe(t);
            const nus = masque((o) => t[o] >= 0 && !eau[o] && !CONTOUR.has(t[o]));
            const bord = voisins(nus, false);
            expect(TOUS.filter((o) => bord[o] && t[o] < 0), `image ${i}`).toEqual([]);
        });
    });

    it.each(HUIT)('%s : ses pieds restent au sol, sans bouger tant qu’il crache, et sa tête ne part pas d’un côté', (serie) => {
        const { poses, jet } = crachat(serie);
        expect(poses.map(({ pixels }) => Math.max(...pixels.map(([, y]) => y)))).toEqual(poses.map(() => -1));
        const bottes = jet.map(({ t }) => TOUS.filter((o) => t[o] >= 0 && Y(o) >= SOL - 3 && Y(o) < SOL).map(X)).map((x) => `${Math.min(...x)} ${Math.max(...x)}`);
        expect(new Set(bottes).size, `${bottes}`).toBe(1);
        const tetes = poses.map(({ t }) => teteDe(t));
        tetes.slice(1).forEach((x, i) => expect(Math.abs(x - tetes[i]), `image ${i + 1}`).toBeLessThanOrEqual(1));
    });

    // « le lever des bras au début est pas réaliste » (J-2026-12-28-AC), puis le trou des aisselles (T-0122)
    it('b : de face, ses manches coulent jusqu’au ventre : ni creux dessous, ni noir sous les bras levés, ni reste de bras en travers, ni trou', () => {
        const { avant, jet } = crachat('b');
        [...avant, ...jet].forEach(({ t }, i) => {
            if (i) expect(creuxDe(t), `image ${i} : un px, c'est le tour d'un gant levé`).toBeLessThanOrEqual(1);
            expect(filDe(t), `image ${i}`).toBe(false);
            const dehors = remplir(vide(t), TOUS.slice(0, LARGE), false);
            expect(TOUS.filter((o) => t[o] < 0 && !dehors[o]), `image ${i}`).toEqual([]);
        });
        avant.forEach(({ t }, i) => expect(aissellesDe(t), `image ${i}`).toBe(0));
    });

    it.each(HUIT)('%s : son ventre ne regrossit jamais, et finit mince', (serie) => {
        // sa largeur sous les épaules ; l'eau, qui revient toutes les trois images, en cache la même part un tour plus tard
        const larges = crachat(serie).jet.map(({ t }) => TOUS.filter((o) => Y(o) >= SOL - 15 && BLEUS.has(t[o])).map(X)).map((x) => Math.max(...x) - Math.min(...x) + 1);
        larges.slice(3).forEach((l, i) => expect(l, `${larges}`).toBeLessThanOrEqual(larges[i]));
        expect(larges.at(-1)).toBeLessThanOrEqual(0.65 * larges[0]);
    });

    it.each(HUIT)('%s : une fois l’eau entière, ni bouton de bretelle ni goutte posée sur le ventre', (serie) => {
        crachat(serie).jet.slice(2).forEach(({ t }, i) => {
            const ventre = (o) => Y(o) >= SOL - 17 && Y(o) < SOL - BOTTES;
            expect(TOUS.filter((o) => ventre(o) && BRETELLES.has(t[o])), `image ${i}`).toEqual([]);
            const gouttes = taches(est(t, EAU)).filter((m) => compte(m) <= 6 && pleins(m).some(ventre));
            const posees = gouttes.filter((m) => pleins(voisins(m)).every((o) => m[o] || BLEUS.has(t[o])));
            expect(posees.map(compte), `image ${i}`).toEqual([]);
        });
    });

    it.each(HUIT)('%s : vidé, il baisse les bras par étapes, puis se tient debout, normal, une seconde au moins', (serie) => {
        const { apres } = crachat(serie);
        const [debout] = jouer(mario, 'debout', serie).map(({ pixels }) => ({ t: toile(pixels) }));
        expect(apres.map((p) => memeImage(p, debout))).toEqual(apres.map((_, i) => i === apres.length - 1));
        expect(differentes(apres)).toBeGreaterThanOrEqual(3);
        expect(serieDe(mario.table, 'gros_crache', serie).boucle, 'il s’y tient').toBe(false);
        const gif = lireGif(readFileSync(join(APERCUS, '31-gros-crache.gif')));
        expect(imagesDeLaCase(gif, casesDuGif(gif)[ROSE.indexOf(serie)]).at(-1).duree).toBeGreaterThanOrEqual(1000);
    });

    it('n’a aucune couleur que Mario et son eau n’aient pas sur la planche', () => {
        const planche = lirePng(readFileSync(join(RACINE, 'sources', 'planches', 'mario-overworld.png')));
        const recette = JSON.parse(readFileSync(join(APERCUS, 'possibilites.json'), 'utf8'));
        const animations = recette.animations.filter(({ nom }) => ['debout', 'gros_debout', 'gros_crache'].includes(nom));
        const couleurs = new Set();
        for (const { frames } of extraireRecette({ ...recette, animations }, () => planche)) {
            for (const { image: { pixels: p } } of frames) for (let o = 0; o < p.length; o += 4) if (p[o + 3]) couleurs.add((p[o] << 16) | (p[o + 1] << 8) | p[o + 2]);
        }
        for (const serie of HUIT) for (const { pixels } of crachat(serie).poses) expect(pixels.filter(([, , c]) => !couleurs.has(c)), serie).toEqual([]);
    });
});
