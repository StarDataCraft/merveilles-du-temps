# Mettre le musée en ligne

`npm run build` produit `dist/` : des fichiers statiques, avec des chemins relatifs. Il suffit de les servir en HTTPS. Aucune ressource n'est chargée depuis un autre site.

## Dans ce dépôt

Le site est servi par GitHub Pages depuis la racine de la branche `main`. Le code se trouve dans `source/`. Pour mettre à jour : `cd source && npm ci && npm test && npm run build`, puis remplacer à la racine `index.html`, `assets/`, `sw.js`, `manifest.webmanifest` et les icônes par le contenu de `source/dist/`.

## Options simples

- **Hébergeur de fichiers statiques** (Netlify, Cloudflare Pages, Vercel) : commande `npm run build`, dossier `dist`.
- **GitHub Pages** : publier le contenu de `dist/`. Les chemins relatifs permettent un sous-dossier.
- **Serveur personnel** : copier `dist/` dans le dossier web. Exemple nginx :

```nginx
server {
  listen 443 ssl; server_name exemple.fr; root /var/www/merveilles;
  location / { try_files $uri $uri/ /index.html; }
  location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
  location = /sw.js { add_header Cache-Control "no-cache"; }
}
```

HTTPS est nécessaire pour le micro et l'ouverture hors connexion. À chaque publication importante, changer le nom du cache (`merveilles-v1`) dans `public/sw.js`.

## Fichier unique

`npm run build:single` produit `dist-single/index.html`, qui contient tout (environ 700 ko). Il s'ouvre aussi depuis un disque ; le micro dépend alors du navigateur.

## Diffusion internationale et Chine continentale

Le site n'appelle aucun service extérieur : ni polices distantes, ni statistiques, ni bibliothèque en ligne. Il peut donc être copié tel quel chez un hébergeur local.

- Un hébergement ou un CDN situé en Chine continentale demande en général un enregistrement ICP au nom d'une entité autorisée.
- Sans cet enregistrement, un hébergement à Hong Kong ou à Singapour est une solution courante, sans garantie de vitesse ni de disponibilité.
- Rien n'a été testé depuis la Chine. Faire vérifier l'accès sur place avant toute annonce.

## Sauvegardes des joueurs

Les données sont liées à l'adresse du site. Si l'adresse change, les joueurs doivent d'abord enregistrer une copie (Réglages), puis la restaurer.
