<!-- socle: couche=backlog zone=publique -->
# B-0026 — L'exposant des promenades de la nourriture et du fantôme arbitré, et son commentaire mis d'accord

> statut : ouvert · origine : J-2026-12-02-M · lu : backlog@4f55ab0a

`getRandomPointInCircle` (`utils.js`) tire les points que visent la
nourriture (cercle de 75 px) et le fantôme (150 px) à une distance du
centre de r × U^0,3. Le commentaire dit « racine carrée pour uniformité »,
soit l'exposant 0,5. Mesuré par simulation (J-2026-12-02-L) : avec 0,3,
10 % des points dans le demi-rayon et un trajet moyen de 1,01 r ; avec 0,5,
25 % et 0,90 r. La correction n° 7 de B-0012 récrivait ce commentaire en
disant le biais « volontaire » ; l'humain la sort des bugs : c'est un
coefficient, qu'il arbitrera ici, rien ne changeant d'ici là
(D-0028@c60f8cb1, C-0013@45b73f9b).

## Satisfait quand

- [ ] l'humain a choisi l'exposant des promenades
- [ ] le code prend cet exposant, et son commentaire dit ce qu'il fait
