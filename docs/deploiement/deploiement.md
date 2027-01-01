# Documentation de déploiement

Ce document permet à une personne qui n'a pas développé l'application de
l'installer, la lancer en local et la déployer en recette.

## 1. Architecture de déploiement

```mermaid
flowchart LR
    GH["GitHub<br/>(master)"] -->|"push"| CI["CI<br/>lint, tests, build"]
    CI -->|"si elle réussit"| CD["Deploy (recette)"]
    CD -->|"1. construction<br/>3. mise en ligne"| APP["Vercel<br/>application"]
    CD -->|"2. migrations"| PG[("Neon<br/>PostgreSQL")]
    CD -->|"images Docker"| GHCR["GitHub Container<br/>Registry"]
    APP --> PG
    APP --> MG[("Atlas<br/>MongoDB")]
```

Plateforme proposée : **Vercel, Neon et MongoDB Atlas** (ADR 008). Ce choix est
à faire valider par le formateur (CDC, section 7.1). L'hébergement sur un
serveur avec Docker Compose reste possible (section 4.4).

## 2. Variables d'environnement

| Variable                                            | Obligatoire | Rôle                                                                 |
| --------------------------------------------------- | ----------- | -------------------------------------------------------------------- |
| `DATABASE_URL`                                      | oui         | Connexion PostgreSQL                                                 |
| `MONGODB_URI`                                       | oui         | Connexion MongoDB (notifications, journal)                           |
| `AUTH_SECRET`                                       | oui         | Secret de signature des sessions (`openssl rand -base64 32`)         |
| `AUTH_URL`                                          | recette     | Adresse publique de l'application (HTTPS)                            |
| `CRON_SECRET`                                       | oui         | Secret de la tâche d'expiration des demandes (R8)                    |
| `SHOW_DEMO_ACCOUNTS`                                | non         | `true` affiche les comptes de démonstration sur la page de connexion |
| `SEED_PASSWORD`                                     | non         | Mot de passe des comptes du jeu d'essai (jamais en production)       |
| `DATABASE_URL_TEST`, `MONGODB_URI_TEST`             | tests       | Bases dédiées aux tests d'intégration et de bout en bout             |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | recette     | Compte et base PostgreSQL du Compose de recette                      |

Les valeurs de développement sont dans `.env.example` ; celles de la recette
dans `.env.recette.example`. **Aucun secret n'est versionné.**

## 3. Installation locale

Prérequis : Node.js 22, Docker Desktop, Git.

Une seule commande (application et bases) :

```bash
docker compose up --build
```

L'application démarre sur http://localhost:3000. Au premier lancement, le
conteneur génère le client Prisma, applique les migrations et charge le jeu
d'essai (sur une base vide seulement).

Sans conteneur pour l'application :

```bash
cp .env.example .env.local        # puis adapter AUTH_SECRET
docker compose up -d postgres mongodb
npm install
npm run db:generate && npm run db:migrate && npm run db:seed
npm run dev
```

Comptes de démonstration (`SHOW_DEMO_ACCOUNTS=true`) : `admin@lescale.test`,
`gestionnaire@lescale.test`, `camille.martin@lescale.test`,
`lucas.bernard@lescale.test`, `ines.garcia@lescale.test`. Mot de passe commun :
valeur de `SEED_PASSWORD` (voir `.env.example`).

## 4. Déploiement en recette

### 4.1 Mise en place (une fois)

Ne jamais copier un secret dans le dépôt, un ticket ou un message.

1. **Neon** : créer un projet PostgreSQL en Europe. Noter les deux adresses de
   connexion : celle dont le nom contient `-pooler` (application) et l'adresse
   directe (migrations).
2. **MongoDB Atlas** : créer un cluster gratuit en Europe et un utilisateur avec
   un mot de passe long. Dans _Network Access_, autoriser `0.0.0.0/0` (les
   adresses de Vercel changent). Ajouter `/lescale` après le nom du serveur dans
   l'adresse de connexion : c'est le nom de la base.
3. **Vercel** : depuis le dossier du projet, créer le projet. Les identifiants
   `orgId` et `projectId` sont ensuite dans `.vercel/project.json`.

   ```bash
   npx vercel link
   ```

4. Dans Vercel, _Settings_ puis _Environment Variables_, pour _Production_ :

   | Variable             | Valeur                                                 |
   | -------------------- | ------------------------------------------------------ |
   | `DATABASE_URL`       | adresse Neon avec `-pooler`                            |
   | `MONGODB_URI`        | adresse Atlas                                          |
   | `AUTH_SECRET`        | secret aléatoire (`openssl rand -hex 32`)              |
   | `AUTH_URL`           | adresse publique, par exemple `https://xxx.vercel.app` |
   | `CRON_SECRET`        | autre secret aléatoire (`openssl rand -hex 32`)        |
   | `SHOW_DEMO_ACCOUNTS` | `false`                                                |

5. Dans GitHub, _Settings_ puis _Environments_, environnement `recette` :

   | Nom                    | Type     | Valeur                            |
   | ---------------------- | -------- | --------------------------------- |
   | `VERCEL_TOKEN`         | secret   | jeton créé dans le compte Vercel  |
   | `VERCEL_ORG_ID`        | secret   | `orgId` de `.vercel/project.json` |
   | `VERCEL_PROJECT_ID`    | secret   | `projectId` du même fichier       |
   | `RECETTE_DATABASE_URL` | secret   | adresse Neon **directe**          |
   | `RECETTE_URL`          | variable | même valeur que `AUTH_URL`        |

6. Lancer le workflow **Deploy (recette)** à la main : il applique les
   migrations et met le site en ligne.
7. Charger les comptes et le catalogue de démonstration. Il n'y a pas
   d'inscription libre : sans cette étape, personne ne peut se connecter. Dans
   PowerShell :

   ```powershell
   $env:DATABASE_URL = Read-Host "Adresse Neon directe"
   $env:SEED_PASSWORD = Read-Host "Mot de passe des comptes de la recette"
   $env:SEED_ONLY_IF_EMPTY = "true"
   npm run db:seed
   ```

   Choisir un mot de passe propre à la recette : la valeur par défaut est
   publique (`.env.example`). Fermer ensuite ce terminal, pour que les commandes
   suivantes n'agissent pas sur la recette.

### 4.2 Déploiement automatique

Quand la CI réussit sur `master` (et seulement dans ce cas), le workflow
`.github/workflows/deploy.yml` :

1. publie les images Docker `runner` et `migrate` sur GHCR ;
2. construit l'application pour Vercel ;
3. applique les migrations Prisma ;
4. met la nouvelle version en ligne ;
5. vérifie que le catalogue répond (`/api/resources`, qui lit la base).

Une construction en échec arrête tout avant les migrations. Sans le secret
`VERCEL_TOKEN`, seules les images sont publiées.

### 4.3 Expiration des demandes (R8)

`vercel.json` planifie un appel par jour à `/api/jobs/expire-requests` (limite de
l'offre gratuite). Vercel envoie lui-même `CRON_SECRET`. Les listes appliquent
aussi l'expiration à chaque affichage.

### 4.4 Autre possibilité : un serveur avec Docker Compose

Copier `docker-compose.recette.yml` et un fichier `.env.recette` (créé à partir de
`.env.recette.example`) sur un serveur muni de Docker, derrière un reverse proxy
HTTPS, puis :

```bash
docker compose -f docker-compose.recette.yml --env-file .env.recette up -d --build
docker compose -f docker-compose.recette.yml --env-file .env.recette run --rm \
  -e SEED_PASSWORD='un-mot-de-passe-long' -e SEED_ONLY_IF_EMPTY=true \
  migrate npx prisma db seed
```

Cette procédure a été répétée le 1er janvier 2027 sur un poste de développement,
avec les images publiées par la CI : migrations, démarrage, jeu d'essai,
connexion et tâche planifiée fonctionnent.

## 5. Retour à la version précédente (rollback)

1. Repérer le dernier commit sain de `master`.
2. Dans GitHub, lancer **Deploy (recette)** à la main (`workflow_dispatch`) avec ce
   commit dans le champ `ref`. Plus rapide : dans Vercel, _Deployments_, choisir
   un ancien déploiement puis _Instant Rollback_.
3. Les migrations Prisma ne sont **pas** annulées automatiquement. Une
   migration destructive doit donc être précédée d'une sauvegarde (section 6) ;
   pour revenir en arrière sur les données, restaurer cette sauvegarde.
4. Vérifier : page de connexion accessible, connexion d'un compte de test,
   catalogue affiché.

## 6. Sauvegarde et restauration des bases

Scripts : `scripts/backup.sh` et `scripts/restore.sh` (PostgreSQL : `pg_dump` au
format custom ; MongoDB : `mongodump` en archive compressée).

```bash
# Sauvegarde (développement)
sh scripts/backup.sh

# Sauvegarde (recette)
COMPOSE="docker compose -f docker-compose.recette.yml --env-file .env.recette" \
  POSTGRES_USER=lescale POSTGRES_DB=lescale sh scripts/backup.sh

# Restauration : remplace le contenu des bases ciblées
sh scripts/restore.sh backups/postgres-AAAAMMJJ-HHMMSS.dump backups/mongodb-AAAAMMJJ-HHMMSS.archive.gz
```

Les photos téléversées sont dans PostgreSQL : elles font partie de la sauvegarde.
Ces scripts visent les bases de Docker Compose. Pour la recette en ligne, lancer
`pg_dump` et `mongodump` avec les adresses de Neon et d'Atlas.

**Test de restauration (12 octobre 2026)** : sauvegarde de la base de
développement, restauration dans des bases vierges (`lescale_restore`),
comparaison :

| Donnée                       | Source | Restaurée |
| ---------------------------- | ------ | --------- |
| Comptes                      | 5      | 5         |
| Ressources                   | 36     | 36        |
| Réservations                 | 7      | 7         |
| Notification de test MongoDB | 1      | 1         |

L'index TTL du journal (un an) est restauré avec la collection.

Fréquence recommandée en recette : quotidienne, conservation de 14 jours.

## 7. Exécution des tests

Voir le [plan de tests](../tests/plan-de-tests.md) pour le détail. Résumé :

| Niveau                      | Commande                                                   | Prérequis                                                     |
| --------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------- |
| Lint, formatage, types      | `npm run lint && npm run format:check && npx tsc --noEmit` | —                                                             |
| Unitaires                   | `npm test`                                                 | —                                                             |
| Intégration                 | `npm run test:integration`                                 | `docker compose up -d postgres mongodb` + base `lescale_test` |
| Système / acceptation (e2e) | `npm run build && npm run test:e2e`                        | idem, `npx playwright install chromium`                       |

Dans la CI, les trois niveaux s'exécutent à chaque pull request ; les rapports
Playwright sont conservés 7 jours en cas d'échec.

## 8. Dépannage

| Symptôme                                                             | Cause probable et solution                                                                                                                                                                                                                    |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Docker Desktop ne démarre pas (`… engine.sock … cannot be accessed`) | Fichier de socket périmé dans `%LOCALAPPDATA%\Docker\run` ou `docker-secrets-engine`, que Windows refuse de supprimer. Le supprimer depuis WSL : `wsl -d docker-desktop -e rm -f /mnt/host/c/Users/<nom>/AppData/Local/Docker/run/<fichier>`. |
| `npm ci` échoue dans Docker : `UNABLE_TO_VERIFY_LEAF_SIGNATURE`      | Un antivirus ou un proxy intercepte HTTPS : l'exclure pour Docker (ne pas désactiver la vérification TLS).                                                                                                                                    |
| `Cannot find native binding` au lancement de Vitest                  | Bug npm sur les dépendances optionnelles : supprimer `node_modules` et `package-lock.json`, puis `npm install`.                                                                                                                               |
| Dépendances anciennes dans le conteneur après une mise à jour        | Le volume `node_modules` est réutilisé : `docker compose up --build -V` le recrée.                                                                                                                                                            |
| Port 3000 déjà utilisé                                               | Un autre conteneur `lescale-app` tourne : `docker compose stop app`.                                                                                                                                                                          |
| Formulaires inertes en production                                    | Page prérendue sans nonce CSP : voir l'ADR 007 (ne pas réactiver `cacheComponents`).                                                                                                                                                          |
