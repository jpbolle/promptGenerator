# Rollup — application

## État actuel

- Production rétablie : modèles `claude-haiku-5-5` (classique, image) et `claude-sonnet-5-5`
  (tutorbot, webapp), testés en local puis sur le VPS.
- Clé Claude : nouvelle clé dans le `.env` du VPS, `USE_SECRET_MANAGER=false`. Ancienne clé
  révoquée par l'utilisateur.
- Clé Google Cloud (compte de service `promptgenerator@vocabulaire-469115`) : révoquée,
  copies effacées du VPS et du MacBook Pro.

## Gotchas actifs

- Chantier « servir la page » codé et testé en local, **pas encore déployé** : tant que l'étape
  VPS du plan n'est pas faite, la production garde l'ancien `index.html` retouché et publie
  encore tout le dossier.

## TODOs

- Mac Studio : supprimer `credentials/service-account-key.json` (clé morte), passer le `.env`
  à `USE_SECRET_MANAGER=false` + nouvelle `CLAUDE_API_KEY`, activer le hook
  (`git config core.hooksPath harnais/hooks`).
- Déployer le chantier (étape 6 du plan `harnais/plans/2026-12-08-servir-la-page.md`), puis
  retirer l'entrée « Maintenant » de `roadmap.md`.

## Historique

- 2026-12-08 — Modèle Sonnet 4.5 retiré le 2026-11-30 → app en panne 8 jours ; passage à
  Haiku 5.5 / Sonnet 5.5 par type de prompt, déployé. Clé Google découverte téléchargeable
  (`express.static`) : déplacée, révoquée ; clé Claude remplacée ; Secret Manager abandonné en
  production. Harnais installé (taille L).
