# Déploiement sur Render — ExamNation

## 1. Variables d'environnement (Render Dashboard → Environment)

| Variable | Valeur |
|---|---|
| `DATABASE_URL` | URL PostgreSQL Neon (format `postgresql://user:pass@host/db?sslmode=require`) |
| `AUTH_SECRET` | Une longue chaîne aléatoire (ex. `openssl rand -hex 32`) |

Build command : `npm install && npx prisma generate`
Start command : `npm run start` (ou laisser `next start` détecté automatiquement)

## 2. Base de données (une seule fois)

Depuis un poste ayant les sources + `DATABASE_URL` dans `.env` :

```bash
npx prisma db push      # crée/met à jour le schéma
npx prisma generate     # génère le client
npm run prisma:seed     # données de démo (examens, candidats, résultats, admin)
```

Alternative : ouvrir le **Shell** du service Render et y exécuter les mêmes commandes.

## 3. Comptes de démonstration (créés par le seed)

| Espace | Identifiants |
|---|---|
| Admin | `admin@examnation.org` / `Admin123!` |
| Admin régional | `regional@examnation.org` / `Regional123!` |
| Agent de saisie | `saisie@examnation.org` / `Saisie123!` |
| Auditeur | `audit@examnation.org` / `Audit123!` |
| Candidat | matricule `BAC2025000001` + code de vérification affiché sur la page résultat (consultation publique par matricule) |

## 4. Vérification après déploiement

- `https://<service>.onrender.com/` → landing page
- `https://<service>.onrender.com/api/exams` → JSON des examens (ne doit plus retourner 500)
- `https://<service>.onrender.com/admin/login` → connexion admin
- `https://<service>.onrender.com/candidat/login` → matricule + code de vérification

## Remarques

- Le plan gratuit Render met le service en veille après inactivité : le premier chargement peut prendre ~50 s (cold start).
- `prisma/seed.ts` est idempotent : il s'arrête immédiatement si la base contient déjà des utilisateurs. Pour re-seeder, videz d'abord la base.
