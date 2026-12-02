<!-- socle: couche=backlog zone=publique -->
# B-0030 — Les sauts composés montrés à l'humain se gardent dans le dépôt, ou l'humain accepte de ne garder que leur description

> statut : fait · origine : J-2026-12-02-BH · pour : humain · lu : backlog@3e4f7f65 · ref : ce commit

Ouvert par la revue de L-0016. Les sauts que l'humain a vus (sans feu,
embrasés, avec la bouffée, le saut complet depuis la planche 1) ont été
composés par des scripts Python et Pillow, hors du dépôt, dans le dossier
temporaire de la session ; leurs GIF aussi. ADR-0004 ne fige pas les sauts
en frames : le jeu les refera. Leurs sprites sont dans `assets/`, leur
enchaînement dans ADR-0004, leurs paramètres au journal
(J-2026-12-02-BH), d'où ils se refont. La perte des scripts serait
irréversible ; l'humain, qui veut « tout garder », dit s'ils entrent dans
le dépôt.

## Satisfait quand

- [x] l'humain a dit s'il veut les scripts des sauts ou leurs GIF dans le dépôt, et ce qu'il veut y est, ou sa réponse au journal dit que la description suffit
