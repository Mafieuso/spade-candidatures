# Candidatures Haut Gradé — Spade

Site statique (GitHub Pages), sans serveur.

- **Candidat** : dossier, famille noble facultative (Zogratis, Snyle, Niaflem, Grinberryall, avec un lore de maison obligatoire),
  lore (modèle ou fichier), puis 20 questions tirées au sort. Quitter la page pendant l'épreuve = faute, sans prévenir.
  À la fin, il télécharge un dossier scellé `.spade` qu'il envoie à un Haut Gradé.
- **Haut Gradé** : `#verif` (bouton « Espace Haut Gradé »). On dépose un ou plusieurs `.spade` : nom, prénom, pourcentage,
  fautes, détail des réponses, lore, bouton « Voir sur HQ » (`https://hq.yugenrp.com/lookup?steamid=<id>`).
  Un dossier modifié à la main est signalé.

Questions : éditer `tools/questions-source.js` (local, non publié) puis `node tools/build.mjs`.
