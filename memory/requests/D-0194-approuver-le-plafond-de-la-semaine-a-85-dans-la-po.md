<!-- socle: couche=demandes zone=publique -->
# D-0194 — Approuver le plafond de la semaine à 85 % dans la politique

> date : 2026-12-28

## Décision demandée

Approuver ta modification de la politique d'autonomie, qui porte à 85 % le plafond d'usage de la semaine pour les sessions programmées.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie pour navigateur, en JavaScript pur sur un canvas 2D, où le joueur survit à des vagues d'ennemis ; il se joue sur ordinateur et sur mobile, et se publie sur GitHub Pages. Le socle est l'outillage de travail de l'agent dans ce dépôt ; sa politique dit ce que l'agent peut faire seul.

**Le chantier.** Le 28 décembre, en levant ta consigne du 3 décembre sur les crédits, tu as demandé de passer le quota de la semaine à 85 %. L'agent suit déjà cette limite, notée en consigne. Il restait à l'écrire dans la politique, que toi seul peux modifier : tu l'as fait le même jour, dans l'éditeur de GitHub, sur la branche `theodubus-patch-1`.

**La question.** La politique est un fichier protégé : même écrite par toi, sa modification n'entre dans la branche principale qu'avec une demande validée qui cite l'empreinte du fichier ; sans elle, la CI refuse la pull request.

Ton commit ajoute ces deux lignes à la fin du fichier, et rien d'autre :

```toml
[handoff]
week_ceiling = 85
```

Le réglage ne sert qu'au calcul de l'heure d'une session programmée : elle attend la remise à zéro de la semaine si l'usage, plus le coût estimé de son lot, dépasse ce plafond, 75 % sans réglage. Tu as gardé le mode manuel par défaut : il ne jouera donc que si tu demandes un jour une session programmée.

## Éléments cités

- `.socle/policy.toml` sha256:25d01d109689d280

## Où regarder

- Ta modification : https://github.com/theodubus/turtle_survival/compare/main...theodubus-patch-1 — vérifier qu'elle n'ajoute que les deux lignes ci-dessus.

## Options

- **Approuver** : l'agent fusionne ta branche dans la pull request 67, celle de la mise à jour du socle. Effort nul. Risque : faible ; une session programmée pourrait partir plus tard dans la semaine, et laisser moins de marge. Réversible : retirer les deux lignes.
- **Refuser** : la politique reste sans réglage, donc à 75 % pour les sessions programmées ; l'agent garde la limite de 85 % pour le reste. Effort nul, risque nul. Réversible : refaire la demande.

## Conséquences

- Si tu valides : l'agent consigne ta réponse mot pour mot, fusionne ta branche dans la pull request 67, puis fusionne celle-ci une fois sa CI verte. Ta branche est ensuite supprimée, étant contenue dans la branche principale.
- Si tu refuses : ta branche n'est pas fusionnée, et la pull request 67 part sans elle.
- Sans réponse : la pull request 67 attend, puisqu'elle porte cette demande.

## Recommandation

Valider. Vérifié : le commit ne change que `.socle/policy.toml`, de ces deux lignes et d'une ligne vide ; le fichier se lit sans erreur et donne bien 85. Supposé : rien.

## Réponses possibles

- `valider` — ta branche entre dans la pull request 67, que l'agent fusionne une fois la CI verte.
- `refuser` — la politique ne change pas.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
