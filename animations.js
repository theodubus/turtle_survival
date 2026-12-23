// Joue une animation d'un personnage par son nom (ADR-0009). Un dossier comme
// assets/bowser a une feuille, images.png, et une table, animations.json : les
// rectangles de ses images, puis chaque animation, par son nom, et ses séries,
// ses directions ou ses versions. Plusieurs animations peuvent partager une
// image : la feuille ne l'a qu'une fois (C-0024).
//   const bowser = await chargerPersonnage('assets/bowser');
//   dessinerAnimation(ctx, bowser, 'nage', { serie: 'bd', temps: now() - debut, x, y });
// (x, y) est le point au sol, au milieu du personnage : d'une animation à
// l'autre, il ne saute pas.

// La feuille et la table d'un personnage, une fois chargées toutes les deux.
export async function chargerPersonnage(dossier) {
    const feuille = new Image();
    const chargee = new Promise((ok, echec) => {
        feuille.onload = ok;
        feuille.onerror = () => echec(new Error(`${dossier}/images.png ne se charge pas`));
    });
    feuille.src = `${dossier}/images.png`;
    const reponse = await fetch(`${dossier}/animations.json`);
    if (!reponse.ok) throw new Error(`${dossier}/animations.json ne se charge pas`);
    const [table] = await Promise.all([reponse.json(), chargee]);
    return { feuille, ...table };
}

// Une série d'une animation : { boucle, duree, poses, retournee }, sa durée en
// ms. Sans nom de série, la seule qu'elle a. Une série qui est le miroir d'une
// autre prend ses poses, retournées au dessin.
export function serieDe(personnage, nom, serie) {
    const animation = personnage.animations[nom];
    if (!animation) throw new Error(`pas d'animation ${nom}`);
    const noms = Object.keys(animation.series);
    if (serie === undefined && noms.length > 1) throw new Error(`${nom} a plusieurs séries : ${noms.join(', ')}`);
    const choisie = animation.series[serie ?? noms[0]];
    if (!choisie) throw new Error(`${nom} n'a pas de série ${serie} : ${noms.join(', ')}`);
    const { boucle, poses } = choisie.miroir === undefined ? choisie : animation.series[choisie.miroir];
    return { boucle, poses, retournee: choisie.miroir !== undefined, duree: poses.reduce((t, [, , , ms]) => t + ms, 0) };
}

// Ce que montre une animation à un instant, en ms depuis son début : le
// rectangle { sx, sy, largeur, hauteur } de l'image sur la feuille, si elle se
// retourne, son coin (x, y) compté depuis le point au sol, et si l'animation
// est finie. Une boucle recommence ; une action tient sa dernière image.
export function poseA(personnage, nom, serie, temps) {
    const { boucle, poses, retournee, duree } = serieDe(personnage, nom, serie);
    const fini = !boucle && temps >= duree;
    let reste = boucle ? ((temps % duree) + duree) % duree : temps;
    const pose = poses.find(([, , , ms]) => (reste -= ms) < 0) ?? poses[poses.length - 1];
    const [image, x, y, , miroir] = pose;
    const [sx, sy, largeur, hauteur] = personnage.images[image];
    return { sx, sy, largeur, hauteur, x: retournee ? -x - largeur : x, y, retourne: Boolean(miroir) !== retournee, fini };
}

// Dessine l'animation, le point au sol en (x, y), agrandie d'echelle ; rend
// vrai quand elle est finie.
export function dessinerAnimation(ctx, personnage, nom, { serie, temps, x, y, echelle = 1 }) {
    const p = poseA(personnage, nom, serie, temps);
    const [largeur, hauteur] = [p.largeur * echelle, p.hauteur * echelle];
    ctx.save();
    ctx.translate(x + p.x * echelle, y + p.y * echelle);
    if (p.retourne) {
        ctx.translate(largeur, 0);
        ctx.scale(-1, 1);
    }
    ctx.drawImage(personnage.feuille, p.sx, p.sy, p.largeur, p.hauteur, 0, 0, largeur, hauteur);
    ctx.restore();
    return p.fini;
}
