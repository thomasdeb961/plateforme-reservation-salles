# Compte rendu : Plateforme de réservation de salles

**Binôme** : Thomas (`thomasdeb961`) et Célestin (`celest6667`)
**Dépôt** : https://github.com/thomasdeb961/plateforme-reservation-salles
**Version livrée** : [v1.1.0](https://github.com/thomasdeb961/plateforme-reservation-salles/releases/tag/v1.1.0), commit `2465bcf`

## Où trouver les preuves

Toutes les preuves sont vérifiables directement dans le dépôt GitHub. Les fichiers du dossier `docs/preuves/` sont des sorties de commandes, pas des captures.

| Mission | Preuve principale |
|---|---|
| 1. Organisation | Historique de `main`, [Issues](https://github.com/thomasdeb961/plateforme-reservation-salles/issues?q=is%3Aissue), `git shortlog -sn --no-merges` |
| 2. Évolutions | [PR #4](https://github.com/thomasdeb961/plateforme-reservation-salles/pull/4) (Thomas), [PR #5](https://github.com/thomasdeb961/plateforme-reservation-salles/pull/5) (Célestin), 41 tests dans `tests/` |
| 3. Revues et conflit | Revues des PR [#1](https://github.com/thomasdeb961/plateforme-reservation-salles/pull/1), [#4](https://github.com/thomasdeb961/plateforme-reservation-salles/pull/4), [#5](https://github.com/thomasdeb961/plateforme-reservation-salles/pull/5) et [#6](https://github.com/thomasdeb961/plateforme-reservation-salles/pull/6), commit de résolution `a8aaee0` |
| 4. CI | `.github/workflows/ci.yml`, [onglet Actions](https://github.com/thomasdeb961/plateforme-reservation-salles/actions), `docs/preuves/runs-ci.txt` |
| 5. Protection | `docs/preuves/protection-main.json`, fusions bloquées visibles dans les PR #1 et #5 |
| 6. Livraison | Tag `v1.1.0`, [GitHub Release](https://github.com/thomasdeb961/plateforme-reservation-salles/releases/tag/v1.1.0), `CHANGELOG.md` |

---

## 1. Organisation du développement (Mission 1)

### Dépôt et accès

Thomas a créé le dépôt `thomasdeb961/plateforme-reservation-salles` à partir du projet de l'enseignant, conservé comme dépôt distant `upstream`. Nous avons choisi un **dépôt indépendant plutôt qu'un fork** : les Issues et la protection de branche y sont disponibles directement, et les Pull Requests visent par défaut notre dépôt, pas celui de l'enseignant. Le dépôt est **public**, car la protection de branche n'est pas disponible sur un dépôt privé avec un compte GitHub gratuit.

Célestin a été ajouté comme collaborateur avec le droit **Write** : il peut créer des branches et ouvrir des PR, mais pas modifier les réglages du dépôt ni contourner la protection de `main`.

### Organisation des branches

Nous avons retenu un **GitHub Flow** : une branche `main` toujours stable et protégée, et une branche courte par sujet, intégrée uniquement par Pull Request.

| Branche | Auteur | Rôle | PR |
|---|---|---|---|
| `chore/socle-qualite` | Thomas | Tests, ESLint, CI, correction d'un bug existant | #1 |
| `feature/gestion-reservations` | Thomas | Évolution 2 | #4 |
| `feature/recherche-disponibilites` | Célestin | Évolution 1 | #5 |
| `chore/release-1.1.0` | Thomas | Préparation de la version 1.1.0 | #6 |

Nous n'avons pas pris Git Flow : avec deux développeurs, deux fonctionnalités et une seule version livrée, les branches `develop` et `release` permanentes auraient ajouté des fusions sans apporter de sécurité supplémentaire. La protection de `main` et la CI jouent déjà le rôle de filet de sécurité.

### Conventions

- **Branches** : `type/description` (`feature/`, `chore/`, `fix/`, `docs/`).
- **Commits** : [Conventional Commits](https://www.conventionalcommits.org/fr/), sous la forme `type(portée): description` (`feat`, `fix`, `test`, `refactor`, `docs`, `ci`, `build`, `chore`). Un commit correspond à un changement cohérent (règles métier, puis API, puis interface, puis documentation), pour que l'historique raconte le travail.
- **Issues** : une Issue par évolution (#2 et #3), avec ses critères d'acceptation. Chaque PR la ferme avec `Closes #n`.
- **Fusion** : *Create a merge commit*, pour garder dans l'historique une trace de chaque intégration (« Merge pull request #n »).

### Identification des contributions

Chacun a configuré `user.name` et `user.email` avec l'adresse de son compte GitHub, donc chaque commit est rattaché à son auteur. Commits hors fusions sur `main` (`git shortlog -sn --no-merges`) :

| Auteur | Commits |
|---|---|
| Thomas | 11 |
| Célestin (`celest6667`) | 7 |
| Cyril Marcq (projet initial) | 1 |

Les commits de Thomas apparaissent sous le nom `Thomas` (commits locaux) ou `thomasdeb961` (fusions faites depuis l'interface GitHub) : c'est la même personne et le même compte.

---

## 2. Évolutions de l'application (Mission 2)

### Évolution 1 : recherche de disponibilités (Célestin, PR #5)

- **Route** : `GET /api/rooms/available?date=AAAA-MM-JJ&start=HH:MM&end=HH:MM&capacity=N`, qui répond 200 avec la liste des salles, ou 400 avec le détail des erreurs.
- **Règles** : une salle est proposée si sa capacité est **au moins** égale au besoin, et si **aucune** de ses réservations ne chevauche la période demandée. Les résultats sont triés de la plus petite à la plus grande salle, pour proposer d'abord la salle la mieux adaptée.
- **Interface** : formulaire « Rechercher une salle disponible » (`public/recherche.js`).
- **Code** : `src/disponibilites.js`.

### Évolution 2 : gestion des réservations (Thomas, PR #4)

- **Routes** : `POST /api/reservations` (201), `PUT /api/reservations/:id` (200) et `DELETE /api/reservations/:id` (204). Les erreurs répondent avec un code précis : 400 (données invalides), 404 (réservation inconnue) ou 409 (créneau déjà pris, avec la réservation en conflit dans la réponse).
- **Interface** : formulaire de création, réutilisé pour la modification, et boutons « Modifier » et « Annuler » sur chaque réservation.
- **Code** : `src/reservations.js` (règles métier) et `server.js` (routes).

### La règle de cohérence centrale

Deux réservations de la **même salle** et du **même jour** sont incompatibles si `debutA < finB` **et** `debutB < finA`. Les inégalités sont **strictes** : des créneaux bout à bout (09:00-12:00 puis 12:00-14:00) sont autorisés. Cette règle est écrite une seule fois, dans la fonction `chevauche()` de `src/reservations.js`, et utilisée par les deux évolutions (voir la revue de la PR #5).

### Cas limites traités et testés

| Cas | Comportement |
|---|---|
| Créneaux bout à bout | Autorisés |
| Même créneau, autre jour ou autre salle | Autorisé |
| Modification d'une réservation sur son propre créneau | Autorisée (la réservation est exclue de la recherche de conflit) |
| Date impossible (31 février, mois 13) | Refusée (400) |
| Heure mal formée (`9h`, `24:00`), fin égale ou antérieure au début | Refusées (400) |
| Capacité nulle, négative ou décimale | Refusée (400) |
| Capacité exactement égale à celle de la salle | Salle proposée |
| Intitulé vide ou composé d'espaces, e-mail invalide, salle inexistante | Refusés (400) |
| Corps de requête qui n'est pas du JSON | Refusé (400) |
| Annulation d'une réservation déjà annulée | 404 |
| Accès à `/server.js`, `/package.json`, `/data/rooms.json` | 404 (seuls les fichiers de `public/` sont servis) |

### Vérifications automatisées : 41 tests (`node:test`)

| Fichier | Tests | Contenu |
|---|---|---|
| `tests/api.test.js` | 6 | Routes existantes, fichiers statiques, fichiers protégés |
| `tests/reservations.test.js` | 13 | Règles métier des réservations |
| `tests/reservations-api.test.js` | 9 | Routes POST, PUT et DELETE |
| `tests/disponibilites.test.js` | 10 | Règles de recherche |
| `tests/disponibilites-api.test.js` | 3 | Route de recherche |

Les tests d'API qui modifient des réservations travaillent sur une **copie temporaire** du dossier `data/` (variable `DATA_DIR`) : ils ne modifient jamais les données de démonstration, et peuvent être relancés autant de fois que nécessaire.

### Compatibilité avec le projet de départ

L'architecture est conservée : serveur Node.js sans dépendance d'exécution, données JSON dans `data/` et page statique dans `public/`. Les routes d'origine sont inchangées. ESLint est seulement une **dépendance de développement**.

---

## 3. Collaboration et intégration (Mission 3)

### Le processus

1. Le développeur crée une branche depuis `main` à jour, puis commite selon les conventions.
2. Il pousse sa branche et ouvre une Pull Request vers `main`, liée à son Issue, en demandant la revue de son binôme.
3. La CI s'exécute automatiquement sur la PR.
4. Le relecteur commente les lignes concernées, puis choisit **Comment**, **Request changes** ou **Approve**.
5. L'auteur corrige sur la même branche, répond au commentaire, et la discussion est marquée **résolue**.
6. La fusion n'est possible que si la PR est approuvée, la CI verte et les discussions résolues (protection de `main`).

### Les revues réalisées

| PR | Relecteur | Observation | Décision | Suite |
|---|---|---|---|---|
| #1 socle qualité | Célestin | Aucun test ne vérifie que les fichiers hors de `public/` sont inaccessibles | **Request changes** | Test ajouté (`8e633c9`), puis **Approve** |
| #4 gestion des réservations | Célestin | Risque d'écrasement si deux écritures du fichier JSON sont simultanées ; validation de la règle des créneaux bout à bout | **Approve** avec commentaires | Limite reprise dans ce compte rendu |
| #5 recherche | Thomas | La règle de chevauchement est dupliquée entre les deux modules | **Request changes** | Factorisation (`1989d84`), puis **Approve** |
| #6 release | Célestin | Numéro de version et CHANGELOG vérifiés | **Approve** | Tag `v1.1.0` |

Chacun a donc **relu le travail de l'autre**, et chacun a vu une de ses PR **refusée en l'état puis corrigée**.

### Le conflit entre deux contributions concurrentes

**Contexte** : Célestin a créé `feature/recherche-disponibilites` depuis `main` **avant** la fusion de la PR #4. Les deux évolutions ont donc été développées en parallèle, sur la même base.

**Déclenchement** : après la fusion de la PR #4 dans `main` (`ff53378`), la PR #5 affichait « This branch has conflicts that must be resolved ».

**Fichiers en conflit**, parce que les deux branches modifiaient les mêmes lignes :

| Fichier | Cause |
|---|---|
| `server.js` | Les deux ajoutaient un `require` au même endroit et des fonctions au même endroit |
| `public/index.html` | Les deux ajoutaient une section juste après « Nos salles » |
| `public/style.css` | Les deux ajoutaient des règles à la fin du fichier |
| `package.json` | Les deux modifiaient le script `check` |
| `README.md` | Les deux complétaient la liste de l'API |

**Résolution** (commit `a8aaee0`, par Célestin) : `git merge origin/main` dans sa branche, puis conservation des **deux** évolutions dans chaque fichier : une section HTML par fonctionnalité, un script `check` unique qui vérifie les 5 fichiers, et toutes les routes dans le README.

**Pourquoi un merge et pas un rebase** : la branche était déjà publiée et en cours de revue. Un rebase aurait réécrit ses commits, et effacé la trace de la résolution. Le commit de fusion `a8aaee0` montre au contraire, dans l'historique, quand et comment le conflit a été résolu, et Célestin a justifié la résolution dans un commentaire de la PR #5.

**Point de vigilance rencontré** : l'option « Accept Both Changes » de VS Code juxtapose les deux blocs **sans les ajuster**. Dans `server.js`, elle faisait disparaître l'accolade fermante de la fonction `rechercherSalles`, et dans `index.html` elle mettait deux titres dans une même section. ESLint (« Parsing error ») et les 41 tests ont servi de vérification après la résolution.

---

## 4. Automatisation des contrôles (Mission 4)

### Le workflow (`.github/workflows/ci.yml`)

Il est **déclenché automatiquement** à chaque Pull Request vers `main` et à chaque push sur `main`. Il tourne sur une machine Ubuntu neuve avec Node.js 20 (la version indiquée dans `package.json`).

| Étape | Commande | Pourquoi ce contrôle |
|---|---|---|
| Installation | `npm ci` | Installe exactement les versions de `package-lock.json` : le résultat est reproductible |
| Analyse statique | `npm run lint` (ESLint) | Détecte les erreurs de JavaScript sans exécuter le code : variables non définies, code inaccessible, fichier mal formé |
| Syntaxe | `npm run check` (`node --check`) | JavaScript n'a pas de compilation : c'est l'équivalent d'un build, qui vérifie que chaque fichier serveur et navigateur est valide |
| Tests | `npm test` (`node --test`) | Vérifie les règles métier et le comportement réel de l'API, cas limites compris |

Nous avons choisi `node:test`, intégré à Node.js, plutôt qu'un framework externe : le projet de départ n'avait aucune dépendance, et ce choix n'en ajoute pas.

### Démonstration 1 : un vrai défaut détecté (PR #1)

| Commit | Contenu | CI |
|---|---|---|
| `1306773` | Ajout des tests, dont un qui vérifie que `/app.js` et `/style.css` sont servis | ❌ Échec : `expected 200, actual 404` |
| `5f8d6e9` | Correction du serveur | ✅ Succès |

Le projet de départ ne servait pas ces deux fichiers : la page restait bloquée sur « Chargement… ». La CI a donc trouvé un défaut réel, avant qu'il ne soit corrigé.

### Démonstration 2 : une anomalie introduite volontairement (PR #5)

| Commit | Contenu | CI |
|---|---|---|
| `0cce057` | Remplacement volontaire de `<` par `<=` dans la comparaison des créneaux : une salle réservée jusqu'à 12:00 devient « occupée » pour une recherche à partir de 12:00 | ❌ Échec du test « une salle reservee juste avant la periode reste disponible » |
| `4c7a92a` | `git revert` de l'anomalie | ✅ Succès |

Nous avons annulé l'anomalie avec `git revert` plutôt qu'avec `git reset` : la branche était déjà poussée, et l'erreur comme sa correction restent ainsi visibles dans l'historique.
**Liens directs vers les exécutions de la CI :**

| Démonstration | Échec ❌ | Retour au succès ✅ |
|---|---|---|
| Défaut réel des fichiers statiques (PR #1) | [run 48162369290](https://github.com/thomasdeb961/plateforme-reservation-salles/actions/runs/48162369290) | [run 48163191646](https://github.com/thomasdeb961/plateforme-reservation-salles/actions/runs/48163191646) |
| Anomalie volontaire `<=` (PR #5) | [run 48291387761](https://github.com/thomasdeb961/plateforme-reservation-salles/actions/runs/48291387761) | [run 48291784083](https://github.com/thomasdeb961/plateforme-reservation-salles/actions/runs/48291784083) |

Les résultats de chaque exécution sont consultables dans l'[onglet Actions](https://github.com/thomasdeb961/plateforme-reservation-salles/actions), et sur chaque commit des PR (croix rouge ou coche verte). La liste des exécutions est exportée dans `docs/preuves/runs-ci.txt`.

---

## 5. Sécurisation de la branche principale (Mission 5)

### Règle de protection de `main`

| Réglage | Effet |
|---|---|
| Require a pull request before merging | Plus aucun push direct sur `main` |
| Require approvals : 1 | Un autre membre doit approuver ; GitHub interdit d'approuver sa propre PR |
| Dismiss stale approvals | Une approbation est annulée si du code est ajouté après |
| Require status checks : « Lint, syntaxe et tests » | La fusion est impossible si la CI échoue |
| Require branches to be up to date | La CI doit avoir tourné sur la version à jour de `main` |
| Require conversation resolution | Toutes les remarques de revue doivent être traitées |
| Do not allow bypassing | L'administrateur est soumis aux mêmes règles |

La configuration exacte est exportée par l'API GitHub dans `docs/preuves/protection-main.json`. Son effet est visible dans les PR : la PR #1 a été bloquée (« All comments must be resolved ») jusqu'à la résolution de la remarque de Célestin, et la PR #5 a été bloquée (« Review required », puis « 1 review requesting changes ») jusqu'à l'approbation de Thomas.

### Limites

- **L'administrateur garde la main sur la règle** : le propriétaire du dépôt peut la désactiver dans les paramètres. La protection empêche les erreurs, pas un administrateur qui voudrait la contourner volontairement.
- **La CI ne vaut que par ses tests** : une règle métier non testée peut casser sans que la CI ne le voie. Nous l'avons constaté en début de projet (voir les difficultés).
- **En binôme, la revue repose sur une seule personne**, qui connaît le contexte et peut manquer de recul.
- **Les tags ne sont pas protégés** : un tag de version pourrait être supprimé ou recréé sur un autre commit.
- **Les contrôles locaux restent facultatifs** : rien n'oblige à lancer les tests avant de pousser. La CI rattrape le problème, mais plus tard.

---

## 6. Livraison de la version (Mission 6)

### Stratégie de versionnage

Nous suivons le **versionnement sémantique** `MAJEUR.MINEUR.CORRECTIF` :
- **MAJEUR** : changement incompatible (une route supprimée ou modifiée) ;
- **MINEUR** : ajout de fonctionnalités compatibles ;
- **CORRECTIF** : correction sans nouvelle fonctionnalité.

La version passe de **1.0.0 à 1.1.0** : deux fonctionnalités sont ajoutées, et les routes existantes fonctionnent à l'identique. La correction des fichiers statiques est incluse dans cette version.

### Publication

1. PR #6 : version passée à `1.1.0` dans `package.json` et `package-lock.json`, ajout de `CHANGELOG.md`, mise à jour du README et du pied de page. Relue et approuvée par Célestin.
2. Tag **annoté** `v1.1.0`, qui garde l'auteur, la date et un message, posé sur le commit de fusion `2465bcf` de `main`.
3. [GitHub Release v1.1.0](https://github.com/thomasdeb961/plateforme-reservation-salles/releases/tag/v1.1.0) créée sur ce tag avec `gh release create --verify-tag`. Elle décrit les nouveautés, les corrections et la compatibilité, avec un lien vers chaque PR. GitHub y joint les archives `.zip` et `.tar.gz` du code exact de la version.

Pour retrouver précisément le code livré : `git checkout v1.1.0`.

---

## 7. Difficultés rencontrées

| Difficulté | Cause | Solution et leçon |
|---|---|---|
| Page bloquée sur « Chargement… » dès le départ | Le serveur fourni ne servait pas `app.js` ni `style.css` | Détecté par les tests (PR #1), puis corrigé |
| CI verte alors que le bug existait | Le dossier `tests/` n'avait pas été commité : la CI tournait sans aucun test | Une CI verte ne prouve rien si les tests ne sont pas dans le dépôt : il faut vérifier ce qu'elle exécute |
| `gh pr create` refusé (« No default remote repository ») | Deux dépôts distants (`origin` et `upstream`) | `gh repo set-default` sur notre dépôt, ce qui évite aussi d'envoyer une PR chez l'enseignant |
| Fusion de la PR #1 bloquée après l'approbation | Une discussion de revue n'était pas résolue | Réponse à la remarque, puis « Resolve conversation » : c'est la protection qui fonctionne |
| Conflit sur 5 fichiers entre les deux évolutions | Deux branches parallèles qui modifient les mêmes zones | Fusion de `main` dans la branche, conservation des deux versions, vérification par ESLint et par les tests |
| « Accept Both Changes » a cassé `server.js` | Les deux blocs sont juxtaposés sans ajustement : une accolade manquait | Toujours relire et relancer les contrôles après une résolution |
| Règle de chevauchement écrite deux fois | Développement en parallèle | Repéré en revue et factorisé (PR #5) |

---

## 8. Réponses aux questions d'analyse

### 1. Avantages et limites de l'organisation de branches retenue

**Avantages** : le GitHub Flow est simple à comprendre et à suivre à deux. `main` reste toujours livrable, chaque évolution est isolée dans sa branche, et chaque intégration passe par une PR relue et testée. Les branches courtes limitent la divergence et donc les conflits.

**Limites** : il n'y a pas de branche pour stabiliser une version avant sa sortie ni pour maintenir plusieurs versions en parallèle (par exemple corriger la 1.1 pendant que la 1.2 est en cours). Une branche qui dure longtemps diverge de `main` et produit des conflits plus lourds, comme celui de la PR #5. Pour une équipe qui livre des versions planifiées et doit maintenir d'anciennes versions, Git Flow ou des branches `release/x.y` seraient plus adaptés.

### 2. Pourquoi une revue de code reste nécessaire avec des tests automatisés

Les tests ne vérifient que ce qu'on a pensé à tester. La revue apporte ce qu'aucun test ne voit :
- **la conception** : la duplication de la règle de chevauchement passait tous les tests, mais elle aurait fini par diverger ;
- **les cas oubliés** : le test sur les fichiers protégés n'existait pas avant que Célestin le demande ;
- **les limites et les risques** : l'écriture concurrente du fichier JSON n'est couverte par aucun test ;
- **la lisibilité et le respect des conventions** ;
- **le partage de connaissance** : chacun connaît maintenant le code de l'autre, ce qui a permis de résoudre le conflit en sachant ce que faisait chaque partie.

### 3. Causes possibles d'un conflit Git et précautions

**Causes** : deux branches modifient les mêmes lignes d'un fichier (notre cas : deux ajouts au même endroit de `server.js` et de `index.html`), un fichier est modifié d'un côté et supprimé de l'autre, deux branches restent longtemps sans être synchronisées avec `main`, ou un fichier central (routes, configuration, styles) est modifié par tout le monde.

**Précautions** :
- des branches courtes, intégrées souvent ;
- synchroniser régulièrement sa branche avec `main` (`git fetch` puis `git merge origin/main`) ;
- des PR petites, qui traitent un seul sujet ;
- se répartir les fichiers ou découper le code en modules (chaque évolution a son fichier dans `src/` et `public/`, ce qui a limité notre conflit à des zones d'ajout faciles à fusionner) ;
- se prévenir avant de toucher un fichier partagé.

### 4. Contrôles sur le poste du développeur ou dans la CI

| | Poste du développeur | Intégration continue |
|---|---|---|
| Quand | Quand le développeur le décide (`npm test`), ou via un hook Git | Automatiquement à chaque PR et à chaque push sur `main` |
| Environnement | Celui de la machine, avec ses versions et ses fichiers non commités | Une machine neuve, avec uniquement le contenu du dépôt et les versions verrouillées (`npm ci`) |
| Obligation | Facultatif, contournable (`--no-verify` pour un hook) | Imposé par la protection de branche |
| Résultat | Visible par le seul développeur | Visible par toute l'équipe, rattaché au commit et à la PR |
| Rôle | Retour rapide pendant le développement | Garantie avant l'intégration |

Notre propre projet l'illustre : en local, les tests existaient, mais la CI ne les voyait pas parce qu'ils n'étaient pas commités. Seule la CI montre ce qui est réellement dans le dépôt.

### 5. Risques d'une CI fonctionnelle sans protection de la branche principale

La CI **signale** un problème mais ne **bloque** rien :
- un développeur peut pousser directement sur `main` sans PR, donc sans revue ;
- une PR peut être fusionnée alors que la CI est rouge, ou avant qu'elle ait fini ;
- un `push --force` peut réécrire ou effacer l'historique de `main` ;
- une PR peut être fusionnée sans approbation, ou avec des remarques non traitées.

La CI devient alors une information que l'on peut ignorer, par exemple sous la pression d'une livraison. La protection de branche transforme ces contrôles en **conditions obligatoires**.

### 6. Retrouver l'origine d'une modification et identifier les versions livrées

**Origine d'une modification** :
- `git blame fichier` donne, pour chaque ligne, le commit et l'auteur ;
- le message du commit, au format Conventional Commits, dit ce qui a changé ;
- le commit de fusion « Merge pull request #n » mène à la PR, qui contient la description, la discussion de revue et le résultat de la CI ;
- la PR mène à l'Issue (`Closes #n`), qui contient le besoin d'origine.

On remonte donc toute la chaîne : ligne → commit → PR → revue → Issue.

**Versions livrées** : chaque version a un tag annoté (`v1.1.0`) posé sur un commit précis de `main`, une GitHub Release qui décrit son contenu, et une entrée dans `CHANGELOG.md`. `git checkout v1.1.0` redonne exactement le code livré, et `git log v1.0.0..v1.1.0` liste tout ce qui a changé entre deux versions.

### 7. Améliorations pour une équipe plus importante

- **Fichier `CODEOWNERS`** : désigne automatiquement les relecteurs selon les fichiers modifiés, avec une approbation obligatoire du responsable de chaque partie.
- **Deux approbations** au lieu d'une, sur les zones sensibles.
- **Modèles d'Issue et de PR** (`.github/`) pour standardiser les descriptions et la liste de vérification.
- **Hooks Git partagés** (Husky et Commitlint) pour vérifier les messages de commit et lancer le lint avant chaque commit.
- **Couverture de tests** mesurée dans la CI, avec un seuil minimal.
- **Analyse de sécurité** des dépendances (Dependabot) et du code (CodeQL).
- **Releases automatisées** : version et CHANGELOG générés depuis les Conventional Commits (par exemple semantic-release).
- **Protection des tags** de version et environnement de recette avant la production (déploiement continu).
- **Une vraie base de données** avec des transactions, à la place des fichiers JSON, qui ne supportent pas les écritures simultanées.
- **Organisation des branches** adaptée au rythme de livraison : Trunk-Based Development avec des feature flags pour livrer souvent, ou branches `release/x.y` pour maintenir plusieurs versions.

---

## 9. Limites connues de l'application

- **Écritures simultanées** : chaque requête relit puis réécrit tout `data/reservations.json`. Deux réservations envoyées exactement au même moment pourraient s'écraser. C'est acceptable pour ce projet (un seul serveur, peu de trafic), mais une base de données serait nécessaire en production (remarque de Célestin, PR #4).
- **Pas d'authentification** : toute personne qui a accès à l'application peut modifier ou annuler n'importe quelle réservation.
- **Réservations dans le passé** : elles restent possibles. Nous ne les avons pas interdites, car les données de démonstration sont elles-mêmes datées de novembre 2026.
