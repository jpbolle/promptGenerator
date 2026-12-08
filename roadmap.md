# promptGenerator — Roadmap

> Où va cette application. **Ce qui est déjà construit ne se lit pas ici** mais dans
> [`init.md`](./init.md) ; ce qui bouge cette semaine est dans la mémoire.

## Maintenant

- *(rien en cours — prochain chantier à choisir dans « Ensuite »)*

## Ensuite

1. Prompts adaptés au contexte belge — TutorBot et WebApp parlent de l'enseignement en
   FWB, plus du Québec *(proposé le 2026-12-08 — à valider)*.
2. Code allégé du Secret Manager — plus de dépendance Google inutilisée
   *(proposé le 2026-12-08 — à valider)*.

## Écarté

| Idée | Pourquoi non | Quand ça pourrait changer |
|---|---|---|
| Google Cloud Secret Manager pour la clé Claude | Ajoutait une clé Google à protéger sur le VPS — c'est elle qui a fuité ; le `.env` suffit | Si plusieurs serveurs devaient partager la clé |
