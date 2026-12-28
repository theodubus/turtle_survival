// Fichier de préparation de vitest : il tourne avant chaque fichier de test,
// dans l'environnement jsdom. Les modules du jeu touchent le DOM dès leur
// chargement ; il leur donne ce que jsdom n'a pas, par deux bouchons, puis le
// canvas qu'`index.html` crée (décision D-0005).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Valeurs initiales des propriétés d'un contexte 2D, celles d'un navigateur.
const PROPRIETES_2D = {
    fillStyle: '#000000',
    strokeStyle: '#000000',
    font: '10px sans-serif',
    textAlign: 'start',
    textBaseline: 'alphabetic',
    direction: 'inherit',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    filter: 'none',
    imageSmoothingEnabled: true,
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    miterLimit: 10,
    lineDashOffset: 0,
    shadowBlur: 0,
    shadowColor: 'rgba(0, 0, 0, 0)',
    shadowOffsetX: 0,
    shadowOffsetY: 0,
};

// Ce que rendent les méthodes dont le jeu lit le résultat ; les autres ne
// rendent rien.
const RESULTATS_2D = {
    measureText: (texte) => ({ width: String(texte).length * 10 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createConicGradient: () => ({ addColorStop() {} }),
    createPattern: () => ({ setTransform() {} }),
    getImageData: (x, y, largeur, hauteur) => ({
        width: largeur,
        height: hauteur,
        data: new Uint8ClampedArray(largeur * hauteur * 4),
    }),
    createImageData: (largeur, hauteur) => ({
        width: largeur,
        height: hauteur,
        data: new Uint8ClampedArray(largeur * hauteur * 4),
    }),
    getLineDash: () => [],
    isPointInPath: () => false,
    isPointInStroke: () => false,
};

// Premier bouchon : un faux contexte 2D, car jsdom n'implémente pas
// `getContext('2d')`. Il garde ce qu'on lui affecte, accepte tout appel de
// méthode et compte les appels de chacune dans `compte`.
function creerContexte2d(canvas) {
    const compte = {};
    const proprietes = { ...PROPRIETES_2D, canvas };
    return new Proxy(proprietes, {
        get(cible, nom) {
            if (nom === 'compte') return compte;
            if (nom in cible || typeof nom !== 'string') return cible[nom];
            return (...args) => {
                compte[nom] = (compte[nom] ?? 0) + 1;
                return RESULTATS_2D[nom]?.(...args);
            };
        },
        set(cible, nom, valeur) {
            cible[nom] = valeur;
            return true;
        },
    });
}

const contextes = new WeakMap();
HTMLCanvasElement.prototype.getContext = function (type) {
    if (type !== '2d') return null;
    if (!contextes.has(this)) contextes.set(this, creerContexte2d(this));
    return contextes.get(this);
};

// Second bouchon : `FontFace` et `document.fonts`, que jsdom n'a pas. La
// police se « charge » aussitôt.
globalThis.FontFace = class FontFace {
    constructor(family, source, descripteurs = {}) {
        this.family = family;
        this.source = source;
        Object.assign(this, descripteurs);
        this.status = 'unloaded';
    }

    load() {
        this.status = 'loaded';
        return Promise.resolve(this);
    }
};

const polices = new Set();
Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: {
        add: (police) => polices.add(police),
        delete: (police) => polices.delete(police),
        has: (police) => polices.has(police),
        check: () => true,
        load: () => Promise.resolve([...polices]),
        ready: Promise.resolve(),
        get size() {
            return polices.size;
        },
    },
});

// Le canvas du jeu, créé par le script en ligne d'`index.html`, exécuté tel
// quel : un changement de la page se retrouve dans les tests.
const page = new DOMParser().parseFromString(
    readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8'),
    'text/html',
);
const scriptsEnLigne = [...page.querySelectorAll('script:not([src])')];
if (scriptsEnLigne.length === 0) {
    throw new Error("index.html n'a plus de script en ligne : la préparation ne sait plus créer le canvas du jeu");
}
for (const script of scriptsEnLigne) {
    new Function(script.textContent)();
}
