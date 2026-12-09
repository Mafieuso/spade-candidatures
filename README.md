# Candidatures Haut Gradé — Spade

Site statique (GitHub Pages). Le candidat remplit son dossier, le lore de son personnage (modèle ou fichier),
puis répond à 20 questions de lore tirées au sort (ordre et propositions mélangés). Quitter la page pendant
l'épreuve (changement d'onglet, retour, rechargement) marque la question comme faute, sans prévenir le candidat.

À la fin, tout est envoyé dans un salon Discord via un webhook : nom, prénom, pourcentage de réussite, fautes,
lien « Voir sur HQ » (`https://hq.yugenrp.com/lookup?steamid=<id>`), un fichier texte complet (dossier, lore, détail
des réponses) et le fichier de lore s'il y en a un.

## Configurer
Mettre l'adresse du webhook dans `config.js` (Discord : salon → Intégrations → Webhooks).

## Modifier les questions
Éditer `tools/questions-source.js` (gardé en local, hors du dépôt public, car il contient les bonnes réponses) puis lancer `node tools/build.mjs` (génère `questions-data.js`).
