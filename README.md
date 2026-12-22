# FitLab — Frontend Next.js

PWA mobile-first pour l'essayage virtuel.

## Setup

```bash
# 1. Installer Node.js 20+ : https://nodejs.org
# 2. Installer pnpm
npm install -g pnpm

# 3. Installer les dépendances
pnpm install

# 4. Configurer l'API backend
cp .env.example .env.local
# Éditer .env.local si le backend tourne ailleurs que localhost:8000

# 5. Lancer
pnpm dev
```

Ouvrir http://localhost:3000

## Architecture

```
src/
├── app/
│   ├── layout.tsx       ← Root layout (fonts, meta, PWA)
│   └── page.tsx         ← App principale (navigation 4 onglets)
├── components/
│   ├── WardrobeScreen   ← Garde-robe + filtres + météo + affiliés
│   ├── TryOnScreen      ← Compose tenue + essayage FASHN
│   ├── HistoryScreen    ← Historique des essayages
│   └── ProfileScreen    ← Profil + préférences
├── lib/
│   ├── api.ts           ← Fetch centralisé vers le backend
│   └── types.ts         ← TypeScript types
└── styles/
    └── globals.css      ← Tailwind + design system FitLab
```

## Backend

Le backend Python (FastAPI) tourne séparément.
Les appels API sont proxied via `next.config.js` rewrites.
En local, les requêtes `/api/` passent par le proxy Next.js lorsque le frontend
et `NEXT_PUBLIC_API_URL` utilisent `localhost` ou `127.0.0.1`. Cela évite les
erreurs CORS tout en conservant les identifiants de session.

La recommandation de tenue est demandée après sélection d'un contexte sur l'accueil.
L'endpoint `POST /api/outfit-of-the-day` doit accepter un corps JSON avec
`context` (`detente`, `professionnel` ou `festif`) et `details` (texte facultatif,
500 caractères maximum), puis transmettre ces informations au modèle IA.

Les mensurations facultatives du profil sont stockées dans `profiles.torso_size`
et `profiles.legs_size` sous forme d'objets JSON associant les parties du corps à
des centimètres, et la pointure européenne entière dans `profiles.feet_size`.
Elles ne sont pas encore utilisées pour les publicités. Pour une base existante,
ajouter les colonnes manquantes si nécessaire :

```sql
alter table public.profiles
  add column if not exists torso_size json,
  add column if not exists legs_size json,
  add column if not exists feet_size integer;
```
