<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

B-0028 (D-0036), avant B-0015 (D-0037) puis B-0025 : les planches, une à
une selon C-0014@ff8d2779 ; les 1, 4 et 8 sont faites.

L-0022 et L-0023 (D-0058 à D-0066) : le magikoopa des planches 3 et 6,
marche, vol, montée sur le balai et attaques en huit directions, les
directions que les planches ne dessinent pas créées par un prototype,
`sources/apercus/magikoopa/prototype/` ; les aperçus montrés à l'humain
(J-2026-12-03-K à AG), les derniers numérotés 63 à 65. Rien n'est dans
`assets/` avant sa validation.

Le magikoopa est validé en entier (D-0074). Sa mise en place (la décision du correctif : le
module de création dans l'outil, le rythme dans `settings.js`, les tests)
est faite, mais pas relue : elle attend en correctif,
`passation/0001-La-cr-ation-des-frames-du-magikoopa-entre-dans-l-out.patch`
(J-2026-12-03-AI).

## Prochaines étapes

1. Session neuve : appliquer le correctif (`git am`), retirer
   `passation/`, verser les frames par l'outil dans `assets/`, `npm test`.
2. Retirer le prototype Python, faire lire aux aperçus la sortie de
   l'outil ; la revue sans contexte ; clore T-0042 à T-0046, L-0022 et
   L-0023 ; la pull request, fusionnée par l'agent.
3. La planche suivante (C-0015@45082cb7) ; B-0015, JA-0003, JA-0004.
