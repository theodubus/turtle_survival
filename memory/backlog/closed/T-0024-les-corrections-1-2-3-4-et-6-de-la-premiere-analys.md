<!-- socle: couche=backlog zone=publique -->
# T-0024 — Les corrections 1, 2, 3, 4 et 6 de la première analyse intégrées

> statut : fait · origine : J-2026-12-02-M · besoin : B-0012 · lu : backlog@20572e96 · ref : ce commit

Un commit : les corrections 1, 2, 3, 4 et 6 de
commit:935b16110e9e50f5ed8826f1b9a1635fdd859681 reportées à la main sur la
branche de travail, la branche ccr-30553fdd-xcu3cm restant intacte
(C-0003@7d0126e7). La n° 5 est remplacée par T-0023 ; la n° 7 est sortie
des bugs (D-0028@c60f8cb1, B-0026).

## Fait quand

- [x] l'écran de fin et la transition n'écrivent plus dans la console : un test, qui échoue avant
- [x] la barre d'invincibilité et de vitesse lit ses durées dans `settings.js` : un test, qui échoue avant
- [x] la suite et le test de fumée passent, la partie se jouant comme avant
