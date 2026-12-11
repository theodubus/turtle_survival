<!-- socle: couche=demandes zone=publique -->
# D-0118 — La nage de la planche 11 : h, d et g plus rapides que les autres directions (04), ou toutes les directions au même rythme, les autres plus vite qu'aujourd'hui (04 bis)

> date : 2026-12-11

## Décision demandée

Pour la nage du Bowser classique (planche 11), garder l'aperçu 04, où les directions de dos et de profil nagent plus vite que les autres, ou l'aperçu 04 bis, où toutes nagent au même rythme, les autres plus vite qu'aujourd'hui.

## Contexte

**Le projet.** Turtle Survival est un jeu de survie gratuit pour navigateur, publié sur GitHub Pages : le joueur, que le projet remplace par Bowser, survit à des vagues d'ennemis. Ses animations viennent de planches de sprites, découpées par un outil du dépôt.

**Le chantier.** La planche 11, le Bowser classique, est parcourue en entier, et chaque action qu'elle permet est montrée dans un aperçu animé (un GIF par action, ses huit directions dedans), avant toute extraction dans le jeu. Tes retours sur ces aperçus en sont à leur septième tour : 04 (la nage), 14 et 30 viennent d'être refaits sur celui du 10 décembre.

**La question.** Tu as fait deux reproches à la nage, qui tirent en sens contraire. Le 9 décembre : la nage est plus rapide dans certaines directions que dans d'autres. Le 10 décembre, deux fois : en d et g (de profil), Bowser s'arrête à chaque fin de coup de bras, et en h (de dos) il saccade. Les deux à la fois ne se règlent pas avec les seules images de la planche.

Le détail. Une brasse est le tour complet de l'animation, les deux bras. La planche a 6 images par brasse en h, d et g (quatre poses seulement), 8 en hd et hg, 10 en bd et bg, 16 en b (images créées comprises). Pour ton premier reproche, l'aperçu faisait chaque brasse en 800 ms dans toutes les directions : h, d et g y gardaient chaque image 133 ms, 7,5 images par seconde, quand hd et hg en gardaient 100 et les autres moins. Mesuré dans le GIF lui-même : h, d et g étaient les seules directions au-dessus de 100 ms par image, exactement celles de ton second reproche ; la correction du 10 décembre visait une autre cause, qui ne suffisait pas.

Créer des images intermédiaires pour h, d et g réglerait les deux : essayées avec l'outil qui a créé celles de bd et bg, elles bavent (des pixels noirs sur la gueule) ; elles ne sont pas montrées.

Les deux aperçus refaits ne gardent aucune image plus de 100 ms en h, d et g :

- 04 : h, d et g font leur brasse en 600 ms, les autres en 800, comme avant. Les autres directions ne changent pas ; h, d et g nagent un quart plus vite qu'elles, ce que tu reprochais le 9 décembre.
- 04 bis : toutes les directions font leur brasse en 600 ms. Toutes nagent au même rythme ; les autres vont un quart plus vite qu'avant : hd et hg à 60 à 80 ms par image, bd et bg à 60, b à 40 avec une image de 20 ms toutes les huit (b, que tu as validé le 10 décembre, était à 40 et 60 ms).

## Éléments cités

- D-0109@5aa10a49 — tes retours du 9 décembre, dont la nage plus rapide dans certaines directions.
- D-0116@df11f59b — tes retours du 10 décembre : d et g s'arrêtent à chaque fin de coup de bras, h saccade.
- D-0117@2a5d5a81 — tes retours du 10 décembre au soir : la nage, toujours le même problème.
- T-0066@68c685f7 — la tâche des aperçus de la planche 11, qui range tes retours.
- J-2026-12-11-A@4d338223 — l'entrée du journal qui mesure les rythmes de la nage, case par case, et dit l'essai des images créées.

## Où regarder

- [La page des aperçus de la planche 11](https://github.com/theodubus/turtle_survival/blob/c6246453a082b00070a14fa3f5c4187dbdfeae92/sources/apercus/bowser-overworld/README.md)

Sur la page, 04 et 04 bis, l'un sous l'autre. D'abord, dans les deux : d et g s'arrêtent-ils encore à chaque fin de coup de bras, h saccade-t-il encore ? Si oui, la cause est ailleurs : réponds `refuser` et dis-le. Sinon, compare : en 04, h, d et g nagent-ils trop vite à côté des autres ; en 04 bis, les autres directions, b surtout, vont-elles trop vite ?

## Options

- **04 bis, toutes au même rythme** : 04 retiré de la page, 04 bis renuméroté 04. Effort : une ligne, la page refaite. Risque : b, hd, hg, bd et bg vont un quart plus vite qu'avant, et b a une image courte toutes les huit. Réversible : une ligne.
- **04, h, d et g plus rapides** : 04 bis retiré. Effort : le même. Risque : l'écart de rythme que tu reprochais le 9 décembre. Réversible : une ligne.
- **Aucun des deux** : je cherche une autre cause, ou une autre façon de créer les images manquantes. Effort : inconnu. Risque : les images créées de h, d et g sont aujourd'hui mauvaises.

## Conséquences

Si tu valides : 04 bis devient la nage, 04 est retiré, la page et le tableau des transitions sont refaits, et la nage te sera remontrée avec le reste. Si tu refuses : les deux restent sur la page, je reprends la nage d'après ce que tu en dis. Sans réponse : les deux restent sur la page, la nage n'entre pas dans le jeu, le reste avance.

## Recommandation

04 bis. Vérifié, par la mesure des GIF écrits, case par case : en 04 bis, toutes les directions font leur brasse en 600 ms, et aucune image ne reste plus de 100 ms ; en 04, h, d et g la font en 600 ms et les autres en 800. Supposé : que 100 ms par image suffise à ôter l'arrêt et la saccade, puisque hd et hg, à 100 ms, ne te les montraient pas ; que b, plus rapide, reste lisible.

## Réponses possibles

- `valider` — 04 bis, toutes les directions au même rythme, devient la nage ; 04 est retiré.
- `garder-04` — 04, h, d et g plus rapides que les autres, reste la nage ; 04 bis est retiré.
- `refuser` — ni l'un ni l'autre : l'arrêt ou la saccade se voient encore, ou aucun des deux rythmes ne va ; je reprends la nage d'après ce que tu en dis.
- `contexte-insuffisant` — la demande revient à l'agent, qui la réécrit en une demande qui la remplace.
