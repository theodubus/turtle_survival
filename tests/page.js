// La page `index.html`, lue par les tests. Ce fichier n'est pas un test : les
// tests l'importent. `page` est le document qu'elle décrit, analysé tel quel.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const page = new DOMParser().parseFromString(
    readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8'),
    'text/html',
);
const scriptsEnLigne = [...page.querySelectorAll('script:not([src])')].map((script) => script.textContent);

// La taille que la page donne au canvas, à son chargement, dans une fenêtre
// de cette taille : le script en ligne d'`index.html`, exécuté tel quel sur
// une page et une fenêtre fictives. Aucune borne n'est recopiée ici.
export function tailleAuChargement(innerWidth, innerHeight) {
    const crees = [];
    const documentFictif = {
        createElement: () => {
            const element = {};
            crees.push(element);
            return element;
        },
        body: { appendChild() {} },
    };
    for (const script of scriptsEnLigne) {
        new Function('document', 'window', script)(documentFictif, { innerWidth, innerHeight });
    }
    if (crees.length !== 1) {
        throw new Error(`index.html crée ${crees.length} éléments au lieu du seul canvas`);
    }
    return { width: crees[0].width, height: crees[0].height };
}
