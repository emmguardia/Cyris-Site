# Cyris — site et espace de gestion

Site de l'association Cyris (étudiants des écoles de Quest Education Group) : vitrine, cours et projets des membres, espace membre et panel d'administration (comptabilité, matériel, adhérents, événements).

Même architecture que le site du Club Quisine :

- **Front** : React 18, Vite, Tailwind 3, servi par nginx (non privilégié).
- **Back** : Node 22+, Express 5, Better Auth (connexion Google), Kysely + MariaDB, migrations versionnées, fichiers sur Cloudflare R2.
- **Déploiement** : images GHCR construites par GitHub Actions (tests, audit, Trivy), chart Helm épinglé par digest, ArgoCD.

## Lancer en local

```bash
# Base de test
docker run -d --name cyris-testdb -p 127.0.0.1:33307:3306 \
  -e MARIADB_ROOT_PASSWORD=rootpw -e MARIADB_DATABASE=cyris_dev \
  -e MARIADB_USER=cyris_user -e MARIADB_PASSWORD=testpw mariadb:11.8

# Back (port 3000)
cd backend && pnpm install
DB_HOST=127.0.0.1 DB_PORT=33307 DB_USER=cyris_user DB_PASSWORD=testpw DB_NAME=cyris_dev node scripts/migrate.js
DB_HOST=127.0.0.1 DB_PORT=33307 DB_USER=cyris_user DB_PASSWORD=testpw DB_NAME=cyris_dev \
  BETTER_AUTH_URL=http://localhost:5173 ALLOWED_ORIGINS=http://localhost:5173 \
  BETTER_AUTH_SECRET=une-cle-locale-quelconque node server.js

# Front (port 5173, /api est relayé vers le back)
pnpm install && pnpm dev
```

Sans back, le front de développement affiche des cours, projets et membres **fictifs** (`src/data/catalogue.js`, `public/demo/`) pour voir le rendu. En production, jamais de démo.

## Tests

```bash
cd backend
node --test test/authz.test.js test/contact.test.js test/json.test.js   # sans base
TEST_DB_HOST=127.0.0.1 TEST_DB_PORT=33307 TEST_DB_USER=cyris_user TEST_DB_PASSWORD=testpw \
  TEST_DB_NAME=cyris_test node --test --test-concurrency=1 "test/**/*.test.js"   # avec base (vidée !)
```

## Pages

| URL | Page |
|---|---|
| `/` | Accueil |
| `/cours-projets` | Cours & Projets (projets en cartes, cours en liste) |
| `/projet?id=…`, `/cours?id=…` | Fiche : schéma, temps et ressources, équipe (5 personnes au plus), texte, documents |
| `/equipe` | Notre équipe |
| `/contact` | Contact (envoi par l'Email-Service, projet `cyris`) |
| `/faq` | FAQ |
| `/login` | Connexion Google |
| `/mon-espace` | Espace membre : proposer un cours ou un projet, suivre ses propositions |
| `/admin` | Administration (rôle admin) |

## Administration

- **Comptabilité** en partie double : opérations, ventilation par catégorie (plan adapté à une asso tech : matériel informatique, hébergement, licences, déplacements CTF…), justificatifs, caisse, remboursements de membres, notes de frais, import de lot `cyris-lot`.
- **Matériel** : fiches (serveurs, réseau, stockage, composants, câbles…), mouvements, contrôles d'inventaire.
- **Adhérents** et **événements** (ateliers, CTF) avec leur bilan.
- **Cours & Projets** : valider, refuser, modifier, archiver, supprimer les propositions.
- **Équipe** (avec présentation), **comptes**, **emails autorisés**.
- **Double validation** des actions sensibles et **historique** inaltérable.

Connexion : une adresse de la liste blanche (rôle fixé par l'admin), ou toute adresse d'un domaine de `allowedEmailDomains` (rôle membre).

## Mise en production

1. Base : créer `cyris_db` et son utilisateur sur MariaDB.
2. Google : client OAuth « Application Web », redirection `https://<host>/api/auth/callback/google`.
3. R2 (facultatif) : un bucket public pour les images et documents.
4. Email-Service : projet `cyris` (branche `cyris` du dépôt Email-Service), namespace `cyris` autorisé.
5. Secrets : copier `charts/cyris/secrets/cyris-secrets.example.yaml` en `cyris-secrets.yaml`, le remplir, puis `scripts/seal-secrets.sh` (produit `charts/cyris/templates/sealed-secret.yaml`, seul fichier de secret committé).
6. Vérifier `host` dans `charts/cyris/values.yaml`.
7. Push sur `main` : la CI construit les images et épingle leurs digests ; puis `kubectl apply -f argocd/cyris.yaml -n argocd`.

## Charte

Couleurs dans `src/styles/tokens.css` (thèmes `sombre` par défaut et `clair`), exposées à Tailwind (`bg-surface`, `text-ink`, `text-accent-ink`…). Typos EB Garamond et IBM Plex Mono. Logos dans `public/logos/`. Photos libres de droits dans `public/images/` (crédits dans `CREDITS.md`).
