<!-- socle: couche=actif zone=publique -->
# Chantier actif

Réécrit au fil du travail et borné. Ce qui en sort s'archive dans le journal.

## En cours

L'ordre que l'humain a fixé (D-0204) : la fusion de Mario, la mise à jour du socle, puis seulement la suite.

Le socle 0.7.0 est posé ; ses fichiers protégés attendent la réponse de l'humain (D-0205). Rien de la suite ne commence avant sa fusion.

B-0028 : les planches sont toutes extraites. Mario, la dernière, a ses trente-huit animations dans `assets/mario`, son crachat et sa lance compris ; l'eau de la lance se calcule, `jets.js` (ADR-0015). Les quarante aperçus sont validés (D-0201@941696f7), sa page est vidée. Reste à l'humain de dire si la bibliothèque lui suffit (T-0126).

B-0015, les tests par mutation, se prépare (T-0127) : la configuration et le brouillon de la demande sont dans `passation/`, à intégrer après la mise à jour du socle. Seize tests du jeu dépendent de leur ordre et faussent les chiffres : les reprendre d'abord (T-0129).

## Prochaines étapes

1. La réponse à D-0205 : la consigner et la pousser, `python3 .socle/socle ci`, puis fusionner la pull request, CI verte.
2. T-0129, puis la demande des tests par mutation (T-0127) et leur pose (T-0128) ; le dossier `passation/` se retire à l'intégration.
3. T-0126 : la courte liste de ses idées, et par quoi commencer. Rien d'autre ne commence en JA-0003 avant sa réponse.
