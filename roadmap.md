# promptGenerator — Roadmap

> Où va cette application. **Ce qui est déjà construit ne se lit pas ici** mais dans
> [`init.md`](./init.md) ; ce qui bouge cette semaine est dans la mémoire.

## Maintenant

- **Servir la page proprement en production** — aujourd'hui `index.html` est retouché à la
  main sur le VPS (l'interface ne se déploie plus) et `server.js` publie tout le dossier du
  projet (une clé Google y a été exposée le 2026-12-08). Résultat attendu : un `git pull`
  met à jour l'interface, et seuls la page et `assets/` sont publiés.
  Plan : [`harnais/plans/2026-12-08-servir-la-page.md`](./harnais/plans/2026-12-08-servir-la-page.md).

## Ensuite

1. Prompts adaptés au contexte belge — TutorBot et WebApp parlent de l'enseignement en
   FWB, plus du Québec *(proposé le 2026-12-08 — à valider)*.
2. Code allégé du Secret Manager — plus de dépendance Google inutilisée
   *(proposé le 2026-12-08 — à valider)*.

## Écarté

| Idée | Pourquoi non | Quand ça pourrait changer |
|---|---|---|
| Google Cloud Secret Manager pour la clé Claude | Ajoutait une clé Google à protéger sur le VPS — c'est elle qui a fuité ; le `.env` suffit | Si plusieurs serveurs devaient partager la clé |
