---
name: session-ritual
description: "Rituel de début et de fin de session de promptGenerator"
user_invocable: true
trigger: "début de session", "nouvelle session", "note ça", "mémorise ça", "vérifie le harnais", "fin de session", "on arrête là", "clôture"
---

# Rituel de session — promptGenerator

## Début de session

1. **Lire le contexte** dans cet ordre :
   - `AGENTS.md` (auto-chargé via le symlink `CLAUDE.md`) — règles impératives
   - `init.md` — briefing technique dense
   - `harnais/memoire/MEMORY.md` + `harnais/memoire/rollup_app.md`
2. **État git** : `git fetch`, `git status -sb`, puis `git log --oneline -5`. Annoncer en une
   ligne : à jour, en retard (proposer `git pull`), en avance, ou divergent (s'arrêter).
3. **Vérifier que les garde-fous sont armés** (une fois par machine) :
   `git config core.hooksPath` doit renvoyer `harnais/hooks`. Vide = le hook pre-push est
   présent mais inactif → le signaler.
4. **Faire le point**, sur un seul écran, dans ce format fixe :
   ```markdown
   ## Où on en était
   <deux ou trois lignes tirées du rollup, avec la date de sa dernière entrée>
   ## Ce qui attend
   - <TODO du rollup> : <ce qui le bloque, tel que le fichier le dit>
   ## Par quoi commencer
   1. <proposition> : <la raison, en quelques mots>
   ```
   - **Trois propositions au plus**, chacune appuyée sur **une ligne qu'on peut citer**
     (rollup, `roadmap.md`, `git status`). Pas de tâche, d'échéance ni de priorité inventée.
   - **Si la mémoire est vide ou ancienne, le dire en premier** : comparer la date de la
     dernière entrée du rollup au dernier commit.
   - Puis **demander par quoi on commence, et s'arrêter là**.
   - ⚠️ **Ne PAS** récapituler les statuts commit/push des sessions passées : `git log` est
     la source de vérité.

## En cours de session : « note ça »

Déclencheurs : « note ça », « mémorise ça », « garde une trace de ça ».

Mettre à jour **tout de suite** `harnais/memoire/rollup_app.md` (état, gotcha ou TODO, plus
une ligne datée en haut de son historique), sans attendre la clôture. Date : `date +%F`.

## Fin de session

Déclencheurs : « fin de session », « on arrête là », « clôture ».

1. **Vérifier** : `node --check server.js` et `harnais/hooks/lint-harnais.sh` doivent passer
   (aussi sur « vérifie le harnais », à tout moment). Tant que le lint n'a pas dit
   « Tout est OK », ne pas annoncer un harnais en ordre.
2. **Résumer la séance en trois lignes au plus** — ce qui a été produit, modifié ou décidé,
   et où — et **laisser l'utilisateur corriger avant d'écrire quoi que ce soit**.
3. **Mettre à jour la mémoire** : compléter `rollup_app.md` (état, gotchas, TODOs, + **une
   ligne** datée **en haut** de son historique). Pas de fichier `session_*.md`. L'index
   reste à une ligne par entrée. Le dépôt est **public** : aucune donnée personnelle, aucune
   clé.
4. **Une règle nouvelle a-t-elle été exprimée aujourd'hui ?** Si oui, **proposer où elle
   va** : `AGENTS.md` si elle ne vaut qu'ici, `0-moi/consignes.md` du dépôt `harnais` si elle
   vaut partout.
5. **Mettre à jour `init.md`** uniquement en cas de changement structurel (nouveau type de
   prompt, nouvelle route, modèle Claude changé, chemin du VPS, gotcha nouveau). Une fois par
   session : ai-je écrit du code de la même forme qu'une fois déjà ? Si oui → proposer un
   pattern dans `init.md`.
6. **Rappels conditionnels** :
   - Nouvelle variable d'environnement ? → à ajouter à la main dans le `.env` du VPS.
   - Un fichier de clé ou un export créé pendant la séance ? → hors du dossier du projet
     (tout le dossier est publié) et non suivi par git.
   - `index-dev.html` modifié ? → l'interface ne part pas en production tant que le chantier
     `index.html` de `roadmap.md` n'est pas livré : le redire.
7. **Proposer le déploiement** (skill `/deploiement`) **et donner la commande VPS** — elle fait
   partie du compte rendu de fin de session dès que du code a changé. **Ne jamais pousser
   sans accord explicite.**
