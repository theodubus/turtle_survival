<!-- socle: couche=backlog zone=publique -->
# B-0009 — Les zones de contact du mode fantôme suivent ce qui est dessiné, ou leur écart est dit voulu

> statut : ouvert · origine : J-2026-11-30-B · lu : backlog@e3b0c442

Dans `elements.js` (lignes 588 et 589), les zones de contact du mode
fantôme vont à l'inverse du dessin : la tortue est dessinée 5 % plus grande
mais sa zone de contact rétrécit (×0,975) ; les ennemis sont dessinés plus
petits (÷1,2) mais leur zone de contact grandit (÷0,9, soit ×1,11). Les
signes semblent inversés, mais l'effet peut être voulu : en mode fantôme,
toucher un ennemi le tue, et une zone plus grande rend le mode plus facile.

Constat de lecture du code. La première étape est de demander à l'humain si
cet écart est voulu.

À reconfirmer avec l'humain avant toute correction : l'agent le réexplique,
ils le reconfirment ensemble, puis l'humain valide (C-0001@4df9d44b).

## Satisfait quand

- [ ] l'humain a dit si l'écart entre le dessin et la zone de contact est voulu
- [ ] les zones de contact du mode fantôme suivent ce qui est dessiné, ou le code dit pourquoi elles s'en écartent
