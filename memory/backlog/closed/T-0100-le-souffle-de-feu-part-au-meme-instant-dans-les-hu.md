<!-- socle: couche=backlog zone=publique -->
# T-0100 — Le souffle de feu part au même instant dans les huit directions

> statut : fait · origine : J-2026-12-27-A · besoin : B-0028 · lu : backlog@b2090810 · ref : ce commit

L'humain (D-0186) : « j'ai l'impression que pour bowser classique […], version 8 directions que le crachat flamme "bas" part avant les autres, […] c'est une impression ou c'est avéré ? »

Avéré, dans les seuls aperçus extraits, 13 et 14. Mesuré sur leurs images, à 30 ms près : le feu sort à 1 260 ms vers le bas, à 1 380 vers le haut et les quatre diagonales, à 1 440 de profil. Dans 02, 03, 09, 10 et 17, à 80 ms par pose partout, il sort ensemble.

La cause est dans `assets/bowser` : `souffle_de_feu` étale ses poses pour que les huit directions finissent ensemble (`ENSEMBLE`, D-0119), et chacune en a un autre nombre avant que la gueule s'ouvre. En jeu, le joueur attendrait donc le feu plus ou moins longtemps selon la direction. Les poses se calent aussi sur l'ouverture et la fermeture de la gueule, aux instants des diagonales, qui ne changent pas.

## Fait quand

- [x] dans `assets/bowser` et `assets/flammes`, la gueule s'ouvre et se referme au même instant dans les huit directions, qui finissent toujours ensemble, et un test le vérifie
- [x] dans 13 et 14, refaits, le feu part au même instant dans les huit directions, et un test le mesure sur leurs images
- [x] 06 de la planche 11, dont viennent ces durées, est refait de même
