<!-- socle: couche=backlog zone=publique -->
# B-0044 — Le hook refuse un script en ligne qui écrit la mémoire dès que son texte cite une commande du socle

> statut : fait · origine : J-2026-12-08-A · pour : socle · lu : backlog@5ad804fb · ref : ce commit

L'agent remplissait une entrée du backlog par un script en ligne. Le texte de l'entrée citait une commande du socle, comme presque toute entrée de la mémoire. Le hook avant outil a pris ce texte pour l'écriture d'un fichier protégé.

L'exemple, rejoué sur le hook dans un clone jetable :

```text
python3 - <<'EOF'
from pathlib import Path
p = Path('memory/backlog/B-9999-essai.md')
p.write_text('Lancer `python3 .socle/socle prune-branches` apres la fusion.')
EOF
```

Le refus, son début mot pour mot : « écriture d'un fichier protégé (.socle/socle, cité par `python3 <<`, un écrivain que le hook ne sait pas lire : il peut l'écrire ; un fichier protégé se lit par `cat` ou par l'outil de lecture, et un texte qui cite un chemin protégé s'écrit par l'outil d'écriture) par le shell ».

Le même script passe quand son texte ne cite pas la commande.

**Attendu** : que `.socle/socle`, cité comme commande (`python3 .socle/socle …`), ne compte pas parmi les chemins que le script peut écrire.

**Ce que ça coûte** : un appel refusé, puis le même texte réécrit par l'outil d'écriture. Rien ne bloque, et les instructions posées par le socle disent déjà ce cas.

Vu avec le socle 0.5.0, et déjà le 8 décembre 2026 avec la 0.2.0.

## Satisfait quand

- [x] l'humain a envoyé l'issue
