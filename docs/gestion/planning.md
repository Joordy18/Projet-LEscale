# Planning du projet L'Escale

## 1. Objet du document

Ce document présente l'organisation prévisionnelle du projet L'Escale, une
application web de réservation de ressources partagées. Il reprend les étapes,
les jalons et les livrables définis dans le cahier des charges.

Le projet est suivi avec une méthode Kanban dans GitHub Projects. Les tâches
sont organisées dans quatre colonnes :

- À faire ;
- En cours ;
- En revue ;
- Terminé.

Pour limiter la dispersion, le nombre de tâches en cours ne doit pas dépasser
deux simultanément.

Ce planning est prévisionnel. Il sera mis à jour au fur et à mesure de
l'avancement afin de comparer le travail prévu au travail réellement réalisé.

## 2. Planning global

| Période          | Étape                 | Objectif                                        | Travail prévu                                                                                     | Résultat attendu                                       |
| ---------------- | --------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| J1-J2            | Tutoriel Next.js      | Prendre en main l'environnement technique       | Étudier Next.js, l'App Router, les composants et les bases du framework                           | Environnement fonctionnel et bases techniques acquises |
| J2-J3            | Analyse et conception | Comprendre et formaliser le besoin              | Rédiger les user stories, identifier les acteurs, concevoir les données et l'architecture         | Dossier d'analyse et dossier de conception             |
| J3-J5            | Socle applicatif      | Obtenir une première application fonctionnelle  | Mettre en place l'authentification, les rôles, le catalogue et l'architecture en couches          | Première démonstration fonctionnelle                   |
| J5 à mi-décembre | Réservations          | Implémenter le cœur métier                      | Développer les réservations, les règles métier, l'annulation et la validation par un gestionnaire | Réservations fonctionnelles et tests unitaires         |
| J6-J7            | Suivi de l'activité   | Tracer les actions et informer les utilisateurs | Ajouter les notifications, le journal d'activité et les tests de sécurité                         | Suivi d'activité fonctionnel                           |
| J7-J8            | Déploiement           | Préparer la mise en recette                     | Déployer l'application, documenter le déploiement et finaliser la sécurité                        | Version de recette et documentation                    |
| J9               | Évaluation            | Finaliser et présenter le projet                | Créer le tag `v1.0`, préparer la soutenance et présenter le bilan                                 | Version évaluée et soutenance                          |

## 3. Étapes et jalons GitHub

Dans GitHub, les milestones servent à regrouper les issues qui appartiennent à
une même période de travail. Ils peuvent représenter une étape du planning ou
un jalon d'évaluation. Les jalons d'évaluation officiels sont signalés dans la
colonne « Nature ».

| Milestone GitHub             | Période          | Contenu                                                                                             | Nature                                      | État                                          |
| ---------------------------- | ---------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------- |
| J1-J2 Tutoriel Next.js       | J1-J2            | Cours d'introduction et tutoriel officiel Next.js                                                   | Étape de travail                            | Terminé                                       |
| J2-J3 Analyse et conception  | J2-J3            | Analyse des besoins, user stories, maquettes, modèle de données, architecture, Docker Compose et CI | Remise de livrables au J3                   | Terminé                                       |
| J3-J5 Démonstration du socle | J3-J5            | Authentification, rôles, catalogue et mise en place des couches                                     | Jalon officiel 1 : démonstration au J5      | Socle terminé, démonstration non réalisée     |
| Mi-décembre Étape 3          | J5 à mi-décembre | Réservations, règles métier, validation gestionnaire et tests unitaires                             | Jalon officiel 2 : pull request « Étape 3 » | Terminé : PR #12, intégrée le 9 novembre 2026 |
| J8 Préparation finale        | J7-J8            | Déploiement, documentation, tests finaux et préparation de la soutenance                            | Étape de finalisation                       | En cours                                      |
| J9 Version v1.0              | J9               | Gel du code, tag `v1.0` et soutenance                                                               | Jalon officiel 3 : évaluation finale        | À faire                                       |

## 4. Livrables et échéances

| Livrable                     | Contenu attendu                                                                                              | Échéance                                | État                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------- | -------------------------------------- |
| Dossier d'analyse            | User stories, critères d'acceptation, cas d'utilisation, questions client, hypothèses, maquettes et parcours | J3 puis mise à jour continue            | Fait                                   |
| Dossier de conception        | Modèles de données, diagrammes, architecture, ADR et éco-conception                                          | J3 puis mise à jour continue            | Fait                                   |
| Code source                  | Application, migrations, seed, Docker Compose et variables d'environnement                                   | J9                                      | Fait, tag `v1.0` à poser au J9         |
| Plan de tests                | Tests unitaires, d'intégration, de sécurité et de bout en bout                                               | Tests unitaires au jalon 2, final au J9 | Fait                                   |
| Pipeline CI/CD               | Lint, tests, build puis déploiement automatique en recette                                                   | CI au J3, CD au J8                      | CI faite ; CD prêt, recette à brancher |
| README                       | Présentation, installation et lancement local                                                                | À jour au jalon 1, final au J9          | Fait                                   |
| Documentation de déploiement | Variables d'environnement, déploiement, rollback, tests et sauvegarde/restauration                           | J9                                      | Faite, à vérifier sur la recette       |
| Dossier sécurité             | Checklist OWASP Top 10 et journal de veille                                                                  | J9                                      | Fait, veille continue                  |
| Support de soutenance        | Présentation, démonstration, choix techniques et bilan                                                       | J9                                      | À faire                                |

## 5. Travail intersession

Entre les deux périodes de cours, le travail prévu est d'environ quatorze
heures. Il porte principalement sur :

- la finalisation des réservations ;
- l'application des règles métier ;
- le workflow de validation par un gestionnaire ;
- les tests unitaires des services métier ;
- les diagrammes de cas d'utilisation et de séquence ;
- la procédure de sauvegarde et de restauration de la base ;
- la mise à jour de la documentation ;
- la veille sur les vulnérabilités.

Une pull request doit être intégrée au moins toutes les deux semaines afin de
maintenir un avancement régulier et traçable.

## 6. Règles de suivi

Chaque tâche du projet doit :

- avoir un objectif clairement défini ;
- être associée à une priorité ;
- comporter des critères d'acceptation ;
- être reliée à un livrable ou à un jalon ;
- être développée sur une branche dédiée lorsqu'elle concerne le code ;
- être intégrée par une pull request ;
- passer en revue avant d'être déplacée dans `Terminé`.

Les priorités sont les suivantes :

- **Haute** : exigence indispensable ou blocage pour un jalon ;
- **Moyenne** : exigence importante ;
- **Basse** : exigence souhaitable ou bonus.

Les bonus ne doivent être développés qu'après les exigences indispensables et
importantes.

## 7. Bilan prévu et réalisé

État au 1er janvier 2027, à compléter après le déploiement en recette et avant
la soutenance. Les étapes sont celles du cahier des charges (section 9).

| Étape                                   | Prévu                                                                             | Réalisé                                                                                                    | Écart et explication                                                                          |
| --------------------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Tutoriel Next.js (J1-J2)                | Chapitres 1 à 16 du tutoriel officiel, environnement de travail                   | Tutoriel terminé ; Next.js, TypeScript strict, Docker Compose et CI initiale intégrés le 7 octobre (PR #7) | Aucun                                                                                         |
| Étape 1 : analyse et conception (J2-J3) | Dossiers d'analyse et de conception remis au J3                                   | Remis les 7 et 8 octobre (PR #8, #9, #10), maquettes Figma référencées le 9 octobre (PR #11)               | Pas de compte rendu client : réponses tirées des notes, hypothèses H-05 à H-11 à confirmer    |
| Étape 2 : socle applicatif (J3-J5)      | Authentification, rôles, catalogue, couches                                       | Socle prêt le 12 octobre                                                                                   | La démonstration du J5 n'a pas été faite                                                      |
| Étape 3 : réservations (mi-décembre)    | Réservations, règles R1 à R8, validation, tests unitaires, diagrammes, sauvegarde | Développé le 12 octobre, intégré le 9 novembre (PR #12)                                                    | En avance d'un mois sur le jalon. Concurrence résolue par une contrainte de la base (ADR 004) |
| Étape 4 : suivi de l'activité (J6-J7)   | Journal, notifications, tests de sécurité et de bout en bout                      | Réalisé avec l'étape 3, tableau de bord compris                                                            | En avance. CSP à nonce incompatible avec les Cache Components (ADR 007)                       |
| Étape 5 : déploiement (J7-J8)           | Recette en ligne, documentation, dossier sécurité                                 | Images publiées automatiquement depuis `master` (PR #29), documentation et dossier sécurité rédigés        | Recette prête pour Vercel (ADR 008), plateforme à faire valider par le formateur              |

### Réussites et difficultés

- **Réussites** : chaque règle de gestion est testée, les tests de bout en bout
  et une revue par rôle ont trouvé des défauts avant la livraison (annulation
  impossible pour un gestionnaire, photos de plus de 1 Mo refusées, tableaux
  illisibles sur mobile).
- **Difficultés** : règles du client encore floues, interception TLS sur le poste
  de développement.
- **À refaire autrement** : découper en pull requests plus petites. La PR #12
  regroupait trois étapes, ce qui la rendait difficile à relire.
