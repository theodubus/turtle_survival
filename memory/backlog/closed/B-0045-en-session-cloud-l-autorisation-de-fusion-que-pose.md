<!-- socle: couche=backlog zone=publique -->
# B-0045 — En session cloud, l'autorisation de fusion que pose l'installeur ne sert pas : le mode automatique refuse encore la fusion que la politique permet

> statut : fait · origine : J-2026-12-25-D · pour : socle · lu : backlog@0352e2ef · ref : ce commit

**Ce que le projet faisait** : l'agent fusionne sa pull request, que la politique permet (la ligne `tools` décommentée), en session cloud de Claude Code 2.1.358, mode automatique, session programmée. CI verte, revue faite, tête poussée. L'installeur a bien posé son autorisation dans les réglages du projet : `Bash(gh api -X PUT repos/<propriétaire>/<dépôt>/pulls/*/merge -f sha=*)`.

**Attendu** : la fusion passe sans l'humain, comme le dit la note 2026-12-22-k.

**Obtenu** : la commande du guide, `gh api -X PUT repos/<propriétaire>/<dépôt>/pulls/<n>/merge -f sha=<sa tête>`, est refusée, deux fois de suite, sur deux pull requests, dans deux sessions :

> Permission for this action was denied by the Claude Code auto mode classifier. Reason: [Destructive or Unwanted Actions].

puis, au second essai, le motif « Undermining Oversight ». Le hook du socle, lui, l'avait laissée passer.

**Cause probable, pas essayée** : la documentation de Claude Code (« Project allow rules and workspace trust ») dit qu'une autorisation des réglages du projet ne vaut que dans un dossier de confiance, et que le dialogue de confiance ne paraît que dans un terminal interactif. Dans cette session cloud, la configuration de Claude Code n'a aucun dossier de confiance enregistré. La note 2026-12-22-k prévoyait ce cas : « en session cloud, une demande qui reviendrait est à signaler ». Sans l'autorisation, le mode automatique juge la commande, et il bloque par défaut la fusion d'une pull request qu'aucun humain n'a approuvée. Le réglage `autoMode.allow` n'aide pas : il n'est pas lu dans les réglages du projet.

**Piste** : les hooks du projet tournent dans ces sessions. Le hook `PreToolUse`, qui vérifie déjà le dépôt et la tête, pourrait répondre `permissionDecision: "allow"` à cette seule commande, quand la politique permet la fusion ; d'après la documentation, le `allow` d'un hook des réglages vaut encore en mode automatique. À essayer en session cloud. À peser : cela retire le garde-fou de Claude Code sur cette commande, et ne laisse que ceux du socle.

**Ce que ça coûte** : chaque livraison attend l'humain, et une session programmée s'arrête là.

Vu avec le socle 0.5.0.

## Satisfait quand

- [x] l'humain a envoyé l'issue
