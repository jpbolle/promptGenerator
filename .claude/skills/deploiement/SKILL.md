---
name: deploiement
description: "Déployer promptGenerator sur le VPS Hostinger — une surface, mise à jour manuelle"
user_invocable: true
trigger: "deploy", "déployer", "mettre en prod", "push prod"
---

# Déployer promptGenerator — 1 surface, MANUELLE

⚠️ Le push sur GitHub **ne met rien en production**. Le VPS ne change qu'avec la commande
ci-dessous, tapée par l'utilisateur. Oublier cette étape = l'utilisateur croit avoir livré
une version qui n'est pas celle que voient les apprenants.

## Surface unique — l'application (VPS Hostinger)

Toujours **une étape à la fois**, en attendant le « ok » de l'utilisateur entre chacune.

1. `node --check server.js` doit passer (le hook pre-push le bloque sinon).
   Si l'appel à l'API Claude a changé : un vrai appel par type de prompt en local, avec
   l'accord de l'utilisateur (coût réel).
2. **Proposer un changement de version — ou pas**, en une ligne avec la raison (gros
   changement → `2.0` → `2.1` ; mineur → `2.0.1`). L'utilisateur tranche. Le numéro est
   dans `index-dev.html` (« Version 2.0 - 2026 ») — tant que le chantier `index.html` de
   `roadmap.md` n'est pas livré, il n'arrive pas en production.
3. `git fetch` puis `git status -sb` — vérifier que l'autre Mac n'a pas poussé entre-temps.
4. Donner la commande de commit (anglais, conventionnel), **en ne nommant que les fichiers
   concernés**. C'est l'utilisateur qui la tape. Puis `git push` — idem.
5. Donner la commande VPS, à coller dans le **terminal web Hostinger** (hPanel → VPS →
   Terminal) — **ne jamais tenter de SSH** :
   ```
   cd /var/www/html/promptGenerator && git pull && pm2 restart prompt-generator && sleep 3 && curl -s http://localhost:3000/api/test-claude
   ```
   - Si `package.json` a changé : insérer `npm install` après `git pull`.
   - Résultat attendu : `"success":true`. Sinon :
     `pm2 logs prompt-generator --lines 20 --nostream`.
6. **Si `index-dev.html` a changé** : prévenir l'utilisateur que l'interface **ne part pas**
   en production (gotcha de `AGENTS.md`), tant que le chantier `index.html` n'est pas livré.

## Checklist post-déploiement

Ces réglages **ne voyagent pas avec le code** :

- Nouvelle variable d'environnement ? → l'utilisateur l'ajoute dans le `.env` du VPS
  (`cd /var/www/html/promptGenerator && nano .env`), puis `pm2 restart prompt-generator`.
- Modèle Claude changé ? → le test `/api/test-claude` n'appelle que le modèle par défaut
  (Haiku) : générer aussi un prompt TutorBot ou WebApp dans l'app en ligne.
- Aucun fichier secret dans `/var/www/html/promptGenerator` : tout le dossier est publié.
