# Éclat App Landing

crée une jolie landing page avec plusieurs sections dans le même thème, même police et palette de couleur pour cette app, et les pages de connexion, inscription(séparé en deux comme sur cette image) ne doit être attaché ni à google, mail etc, juste des champs où on renseigne son nom et mot de passe. sur la version android à droite l'image ne doit pas apparaitre.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6c9051ea-b46e-43c0-8ad3-0942c439e898).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Installation locale

Il faut Node.js 22+, [Bun](https://bun.sh) et MySQL 8+ ou MariaDB (celle de XAMPP convient).

1. Créer la base et les tables : `mysql -u root -p < database/schema.sql`
2. Créer l'utilisateur dans MySQL :
   ```sql
   CREATE USER 'my_m'@'localhost' IDENTIFIED BY 'votre_mot_de_passe';
   GRANT SELECT, INSERT, UPDATE, DELETE ON my_m.* TO 'my_m'@'localhost';
   ```
3. Copier `.env.example` vers `.env` et y mettre ce mot de passe.
4. `bun install`
5. `bun run dev`

Pages : `/` (landing), `/connexion`, `/inscription`, puis après connexion `/souvenirs`, `/calendrier`, `/favoris`, `/cartes`.

Base créée avant l'ajout des avatars : lancer une seule fois `mysql -u root -p my_m < database/migration-avatar.sql`.

Base créée avant le vœu modifiable : lancer aussi une seule fois `database/migration-cartes.sql`.

Pour les modèles et la photo des cartes : lancer ensuite `database/migration-cartes-photo.sql`.

Après l'inscription, `/avatar` propose un avatar (modifiable ensuite en cliquant dessus dans le menu). Les dessins sont produits par la bibliothèque DiceBear (style Lorelei, CC0), sans service externe.

Les photos des souvenirs sont enregistrées dans MySQL : une sauvegarde de la base les inclut.

En production : `bun run build` puis `bun run start`.

L'hébergement Lovable Cloud ne fournit pas MySQL : le site doit tourner sur un serveur Node.
