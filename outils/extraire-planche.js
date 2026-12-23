// Extrait les animations d'une planche selon sa recette (ADR-0002) :
//   node outils/extraire-planche.js <recette.json> <dossier de sortie> [--remplacer]
// Par exemple, pour regarder les frames avant de les verser dans `assets/` :
//   node outils/extraire-planche.js sources/planches/goombas.json /tmp/extraits
import { extrairePlanche } from './planches.js';

const [recette, sortie, option] = process.argv.slice(2);
if (!recette || !sortie || (option && option !== '--remplacer')) {
    console.error('usage : node outils/extraire-planche.js <recette.json> <dossier de sortie> [--remplacer]');
    process.exit(2);
}
try {
    const ecrits = extrairePlanche(recette, sortie, { remplacer: option === '--remplacer' });
    console.log(`${ecrits.length} fichiers écrits sous ${sortie}`);
} catch (erreur) {
    console.error(erreur.message);
    process.exit(1);
}
