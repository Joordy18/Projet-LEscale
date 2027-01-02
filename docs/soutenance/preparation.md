# Préparation de la soutenance

Support : [soutenance.pptx](./soutenance.pptx). Le texte à dire et la durée de
chaque diapositive sont dans les commentaires du diaporama.

Format : 15 minutes de présentation, 10 minutes de questions avec une éventuelle
modification de code, 5 minutes de délibération.

## Avant de commencer

1. Compléter les diapositives 11 et 12 selon l'état de la mise en ligne.
2. Vérifier les nombres de tests de la diapositive 10 avec la dernière CI.
3. Repartir d'un jeu d'essai propre. **Cette commande efface les bases locales** :

   ```bash
   docker compose down -v
   docker compose up --build
   ```

4. Ouvrir deux fenêtres, dont une privée : l'une pour l'adhérente, l'autre pour
   le gestionnaire. Les comptes sont affichés sur la page de connexion en local.
5. Ouvrir l'éditeur sur `lib/domain/reservation-rules.ts`.

## Démonstration (3 min 30)

| Étape | Compte       | Action                                                     | À montrer                               |
| ----- | ------------ | ---------------------------------------------------------- | --------------------------------------- |
| 1     | Aucun        | Ouvrir le catalogue puis la Salle des Tilleuls             | Consultation sans compte, créneaux pris |
| 2     | Camille      | Réserver la salle de 8 h à 14 h, dans une dizaine de jours | Refus : 4 heures au maximum             |
| 3     | Camille      | Corriger : 9 h à 11 h                                      | Réservation confirmée                   |
| 4     | Camille      | Demander le Studio des voix, 9 h à 11 h                    | Demande en attente                      |
| 5     | Gestionnaire | Ouvrir Demandes, refuser avec un motif                     | Motif obligatoire                       |
| 6     | Gestionnaire | Ouvrir Journal                                             | Qui a fait quoi, et quand               |
| 7     | Camille      | Ouvrir les notifications                                   | Le motif du refus                       |

Choisir un jour du lundi au samedi : les salles sont fermées le dimanche.
En cas de panne, commenter les captures de la diapositive 3.

## Questions probables

**Pourquoi deux bases ?** Les réservations ont des relations et des contraintes
fortes : PostgreSQL. Le journal et les notifications sont des documents
indépendants, avec des détails variables et une durée de vie : MongoDB (ADR 003).

**Pourquoi ne pas seulement vérifier la disponibilité dans le code ?** Deux
demandes simultanées peuvent passer la vérification ensemble. La contrainte
d'exclusion de PostgreSQL refuse la seconde (ADR 004).

**Et pour le quota ?** Un verrou par adhérent et par catégorie fait passer ses
demandes l'une après l'autre (`createWithQuota`).

**Que se passe-t-il si MongoDB tombe ?** La réservation est enregistrée quand
même ; l'échec du journal est consigné côté serveur.

**Comment empêcher un adhérent de modifier la réservation d'un autre ?** Le
service compare le propriétaire à la personne connectée et répond « introuvable ».
L'affichage des boutons ne protège rien.

**Qu'est-ce qu'un nonce ?** Un jeton aléatoire, différent à chaque réponse. Le
navigateur n'exécute que les scripts qui le portent (ADR 007).

**Où est l'injection de dépendances ?** Les services reçoivent leurs repositories
par le constructeur, assemblés dans `lib/services/index.ts`. Les tests les
remplacent par des versions en mémoire.

**Pourquoi les photos sont-elles dans PostgreSQL ?** Vercel n'a pas de disque
permanent. Elles sont limitées à 2 Mo et sauvegardées avec la base (ADR 008).

**Comment revenir en arrière après un mauvais déploiement ?** On relance le
workflow avec une version précédente. Une migration destructive demande en plus
de restaurer la sauvegarde (voir le guide de déploiement).

**Quelles sont les limites ?** Le compteur de tentatives de connexion est en
mémoire, propre à chaque instance. Auth.js est en version bêta. Certaines règles
du client restent des hypothèses, notées dans le dossier d'analyse. Aucun audit
d'accessibilité externe n'a été fait.

## Modifications de code à savoir faire

Méthode : modifier, lancer `npm test`, montrer les tests qui échouent, les
corriger. Les trois essais ci-dessous ont été faits le 1er janvier 2027.

| Demande                            | Dans `lib/domain/reservation-rules.ts` | Effet sur les 129 tests unitaires | À penser aussi                                                            |
| ---------------------------------- | -------------------------------------- | --------------------------------- | ------------------------------------------------------------------------- |
| Quota de 2 réservations            | `MAX_UPCOMING_PER_CATEGORY = 2`        | 5 échecs                          | Rien : la page de réservation lit la constante                            |
| Annulation jusqu'à 48 heures avant | `MIN_CANCEL_NOTICE_HOURS = 48`         | 6 échecs                          | Le texte « 24 heures » de `app/aide/page.tsx`                             |
| Fermeture à 22 h                   | `closeMinute: 22 * 60`                 | 1 échec                           | Le message du même fichier, `app/aide/page.tsx` et la page de réservation |

Ces échecs sont normaux : les tests décrivent l'ancienne règle.

## Répétition

Chronométrer une fois en entier, démonstration comprise. Le minutage prévu est
de 14 min 30 ; en cas de retard, raccourcir les diapositives 4 et 6.
