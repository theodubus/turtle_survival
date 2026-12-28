<!-- socle: couche=backlog zone=publique -->
# T-0122 — Le trou aux aisselles de Mario de face, dans l'aperçu 31, quand il lève les bras

> statut : fait · origine : J-2026-12-28-AF · besoin : B-0028 · lu : backlog@96833391 · ref : J-2026-12-28-AG

L'humain l'a montré deux fois : « des trous dans le corps au niveau des aisselles quand il leve les bras » (J-2026-12-28-AE), puis, après une première correction, « Le trou aisselles est pas reglé », sur [une image annotée](https://github.com/theodubus/turtle_survival/blob/3f243906059f008176de97209bda2c2dab009896/sources/apercus/mario/remarque-aisselles.jpg). Ses traits entourent chaque manche, du dessous du coude au ventre.

La correction de J-2026-12-28-AE, la fonction `aisselles` de `crache.py`, n'a repeint que le noir enfermé dans le corps, entre la bretelle et la manche. Ce que l'agent voit dans la zone entourée, à vérifier à la loupe avant de corriger, sur toutes les poses de `lever_les_bras` de face :

- une encoche de vide entre le coude et le ventre : la manche se rétrécit vers le bas quand le ventre, une ligne plus bas, repart deux pixels plus loin ; sur la planche, le corps monte sans creux jusqu'à la manche ;
- un filet rouge sombre, en biais sur le ventre, sous la manche : le bord des bras pris sur la planche de Mario et Luigi.

La vérification d'aujourd'hui ne voit ni l'un ni l'autre : elle est à compléter, et doit refuser les images d'avant.

## Fait quand

- [x] de face, sur chaque pose où il lève les bras, le corps rejoint la manche sans creux ni reste de bras, comme sur la planche ; `verifier.py` le vérifie, et refuse la version d'avant
