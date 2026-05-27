# Annonces Go — monorepo

Deux applications Next.js partageant la même base Supabase.

| App | Commande | Port | Usage |
|-----|----------|------|--------|
| **Saisie** | `npm run dev:saisie` | 3000 | Admins de branche — création d’annonces |
| **Admin** | `npm run dev:admin` | 3001 | Super admin — suivi, validation, export |

## Configuration

Copier `.env.example` vers les deux apps :

```bash
cp .env.example apps/saisie/.env.local
cp .env.example apps/admin/.env.local
# Renseigner NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY (clé anon JWT legacy)
```

## Supabase

Migrations et seed : dossier [`supabase/`](supabase/).

```bash
supabase db push
```

## Déploiement (Vercel)

Créer **deux projets** avec les répertoires racine :

- `apps/saisie`
- `apps/admin`

Installer depuis la racine du monorepo :

```bash
cd ../.. && npm install
```

## Structure

```
apps/saisie/     # Formulaire mobile
apps/admin/      # Tableau de bord
packages/shared/ # Types, client Supabase, utils
supabase/        # SQL migrations
```
