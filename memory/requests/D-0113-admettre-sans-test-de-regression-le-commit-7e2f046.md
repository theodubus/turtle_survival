<!-- socle: couche=demandes zone=publique -->
# D-0113 — Admettre sans test de régression le commit 7e2f046, titré « fix: » par erreur

> date : 2026-12-10

## Décision demandée

Admettre sans test de régression le commit 7e2f046, que l'agent a titré
« fix: » par erreur, pour que la CI de la pull request du lot repasse.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour
navigateur, publié sur GitHub Pages ; le joueur y incarne Bowser, dont les
animations viennent de planches de sprites qu'un outil du dépôt découpe.

**Le chantier.** La planche 11, le Bowser classique : l'agent en montre
chaque action dans un aperçu animé (un GIF par action), que tu corriges
tour après tour avant que rien n'entre dans le jeu. Le 10 décembre, tu as
envoyé un troisième tour de retours (le centrage, la nage, le coup de
poing, des versions bis, des aperçus à retirer) ; l'agent les a traités,
puis un relecteur a trouvé une erreur dans le coup de poing sur place.

**La question.** L'agent a commité la correction de cette erreur avec un
titre qui commence par « fix: » ; le socle traite un tel commit comme un
correctif, qui doit livrer un test qui échoue avant lui et passe après.
Ce commit ne touche qu'un script d'aperçu, ses GIF et la mémoire, qu'aucun
test du projet ne juge : la CI le refuse (le contrôle `tests.regression`).

Le commit est déjà poussé sur la branche de la pull request. Le retitrer
demanderait de réécrire l'historique de la branche par un push forcé, que
la politique réserve à ta décision. Le socle prévoit l'autre issue : une
demande validée qui nomme ce commit l'admet sans test, et le contrôle ne
fait plus qu'avertir. Rien d'autre ne change : ni le code du jeu, ni les
tests, ni les garde-fous.

## Éléments cités

- 7e2f046 — le commit « la tenue du coup de poing sur place ne rejoue plus la frappe », titré « fix: » à tort
- theodubus/turtle_survival#33 — la pull request du lot de la planche 11, dont la CI attend cette réponse
- T-0066@80082c6e — la tâche des aperçus de la planche 11, que ce commit sert

## Où regarder

- https://github.com/theodubus/turtle_survival/commit/7e2f0463690b45995bb8cbb52d4a236ce89745fc :
  vérifier qu'il ne touche que `sources/apercus/bowser-overworld/` (le script
  `apercus.py`, deux GIF, la page) et la mémoire, rien du jeu.
- https://github.com/theodubus/turtle_survival/pull/33 : la CI, rouge sur ce
  seul contrôle.

## Options

- **Admettre le commit sans test** (la recommandation) : effort nul pour
  toi, une réponse ; aucun risque, le commit ne touche pas le jeu ;
  réversible, la décision ne vaut que pour ce commit.
- **Retitrer le commit par un push forcé** : l'agent réécrit l'historique
  de la branche de la pull request ; plus propre dans l'historique, mais
  un push forcé, irréversible pour qui aurait récupéré la branche, et il
  faut ta permission pour lui.
- **Ne rien faire** : la CI reste rouge, et la pull request ne peut pas se
  fusionner à la clôture du lot.

## Conséquences

Si tu valides, la CI de la pull request repasse au vert sur ce contrôle,
qui n'avertit plus que du commit admis. Si tu refuses, l'agent te demande
s'il doit retitrer le commit par un push forcé. Sans réponse, la CI reste
rouge et la fusion attend ; le reste du travail continue.

## Recommandation

Valider. Vérifié : le contrôle `tests.regression`, lancé comme en CI,
refuse le seul commit 7e2f046, faute de fichier qu'un adaptateur juge ;
le code du socle admet un correctif qu'une demande validée nomme par son
SHA ; aucun autre commit de la branche n'est titré en correctif. Supposé :
rien.

## Réponses possibles

- `valider` — le commit 7e2f046 est admis sans test ; la CI repasse
- `refuser` — l'agent ne l'admet pas, et te propose de le retitrer par un push forcé
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
