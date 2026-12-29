<!-- socle: couche=decisions zone=publique -->
# ADR-0018 — L'eau profonde se calcule depuis la forme : un lac descend comme une toile tendue sur ses rives, une rivière a un chenal continu et des gués ; on marche où l'on a pied, on nage ailleurs

> statut : proposée · date : 2026-12-29 · lu : decisions@875e5548

## Contexte

L'humain veut deux eaux, en lac comme en rivière, par zones (D-0218@5818b9c5), et une répartition réaliste du profond et du peu profond (D-0219@a7333b2c). Au premier jet, une rivière avait un trou par virage et un gué à chaque passage, et un lac une bande de largeur égale : cela sonnait faux.
ADR-0017@2e10445f reste : l'eau se calcule au pixel, et un nageur garde ses poses. Celle-ci y ajoute le fond.

## Décision

- **Un lac** (`fondDuLac`, dans `eau.js`) a le fond d'une toile tendue sur ses rives et creusée partout par le même poids (∆h = -1). Il descend vite contre une pointe ou une rive droite, doucement au fond d'une anse, au bout d'un bras et dans un passage étroit, sans réglage par forme. Un côté descend plus vite que l'autre, et l'eau reste basse autour d'une île. L'eau profonde vise une part choisie du lac, de 36 à 56 % au hasard, un peu moins dans un petit lac, que sa rive rogne ; une poche trop peu profonde pour se voir redevient peu profonde ; un petit lac sur deux n'en a pas.
- **Une rivière** (`creerRiviere`) a un chenal d'un seul tenant, qui passe d'une rive extérieure à l'autre, serré contre elle un peu après le creux du virage, avec une plage en face. Entre deux virages, il se resserre et perd du fond ; un passage sur trois, au hasard, est un gué. Le courant suit le chenal, à la même vitesse qu'avant.
- **Qui a pied marche**, un peu ralenti, et le courant ne l'emporte pas ; il saute dans la profonde, y nage, et en ressort d'un saut. La règle vaut pour Bowser et pour les Mario ; la boule roule au fond de l'une et flotte dans l'autre.

Écarté : la seule distance à la rive, qui fait une bande égale partout ; des zones posées à la main, qui ne vaudraient pas pour des formes tirées au hasard.

## Conséquences

Toute forme de lac ou de rivière reçoit son fond sans dessin. `verifier.mjs` juge la répartition, les gués, les plages et chaque traversée. Les parts, les vitesses à pied et la force du courant se régleront avec les autres constantes (B-0052@5196e0db).

Le calcul se fait une fois par lac ou par rivière, à sa création. Mesuré dans une session cloud, forme et rive comprises : 0,1 s pour un lac de 276 px de large, 0,55 s pour un de 800, 1,75 s pour la rivière de tout l'écran, dont l'essentiel cherche le point du cours le plus proche de chaque pixel, comme avant. C'est trop pour une partie en cours : avant d'entrer dans le jeu, ce calcul se fera au chargement ou par morceaux ; à mesurer sur un téléphone.

Défaire : rendre à `creuser` un fond constant ; rien d'autre du jeu ne le lit.
