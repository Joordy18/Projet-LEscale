# ADR 008 — Hébergement de la recette et stockage des photos

## Statut

Proposé : la plateforme reste à faire valider par le formateur (cahier des
charges, section 7.1).

## Contexte

Le cahier des charges demande une recette accessible en ligne, déployée
automatiquement depuis la branche principale. La première solution prévoyait un
serveur Linux avec Docker Compose, à louer et à administrer. Les photos des
ressources étaient enregistrées dans un dossier du serveur.

## Décision

- **Vercel** héberge l'application, **Neon** PostgreSQL et **MongoDB Atlas**
  MongoDB, avec leurs offres gratuites.
- GitHub Actions déploie, et seulement si la CI a réussi sur `master`. Le
  déploiement automatique de Vercel est désactivé (`vercel.json`).
- Les photos sont stockées dans **PostgreSQL** (table `photos`).

## Raisons du choix

- Une application sans dossier local peut être hébergée partout : Vercel, Docker
  ou un autre service.
- La photo et la ressource sont dans la même base : une seule sauvegarde suffit.
- Le volume est faible : 2 Mo au maximum par photo, une photo par ressource,
  environ 40 ressources.
- L'interface `PhotoStorage` isole ce choix : les services métier n'ont pas
  changé.

## Alternatives écartées

- **Cloudflare** : l'adaptateur Next.js ne prend en charge `proxy.ts` qu'à titre
  expérimental, alors que la Content Security Policy en dépend (ADR 007).
- **Serveur avec Docker Compose** : reste possible (`docker-compose.recette.yml`),
  mais demande un serveur, un nom de domaine et sa maintenance.
- **Vercel Blob pour les photos** : lie l'application à un hébergeur et ajoute
  une dépendance.

## Conséquences

- La base grossit avec les photos ; au-delà de quelques centaines, un stockage
  d'objets serait préférable.
- L'offre gratuite de Vercel limite les tâches planifiées à une par jour.
  L'expiration des demandes (R8) est aussi appliquée à chaque affichage des
  listes ; seule la notification peut arriver plus tard.
- La limitation des tentatives de connexion est en mémoire : sur Vercel, chaque
  instance a son propre compteur. La protection est donc moins stricte.
- Atlas doit accepter toutes les adresses IP, car celles de Vercel changent :
  la sécurité repose sur TLS et sur un mot de passe long et propre à la recette.
