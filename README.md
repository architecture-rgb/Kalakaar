# Kalakaar Design Studios

Website for architect Ar. Anurag Aman — Next.js frontend + Django REST API.
See `docs/BLUEPRINT.md` for the product spec and `docs/PROGRESS.md` for status.

## Layout

- `web/` — Next.js 16 (App Router, TypeScript strict, Tailwind 4, next-intl)
- `api/` — Django 5.2 LTS + DRF, PostgreSQL
- `docs/` — blueprint, progress, client-data tracker
- `assets/` — optimised site assets · `assets-raw/` — immutable originals

## Prerequisites

- Node.js 20+ and npm
- Python 3.12+ (developed on 3.14)
- PostgreSQL 16+ (production database; SQLite only for explicit local test runs)

## Web setup

```bash
cd web
npm install
cp .env.example .env        # defaults work for local dev
npm run dev                 # http://localhost:3000 → redirects to /en
```

Checks:

```bash
npm run lint
npm run typecheck
npm run build
```

Locales: `/en` (English) and `/hi` (Hinglish, Roman script, `lang="hi-Latn"`).

## API setup

```bash
cd api
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # then edit .env
```

### PostgreSQL

Two supported local setups. **The system cluster is preferred** if you have
sudo/postgres access; otherwise a user-local cluster works without sudo
(currently set up on this machine — see "User-local cluster" below).

#### Option 1 — system cluster (needs sudo)

```bash
sudo -u postgres psql
```

```sql
CREATE USER kalakaar WITH PASSWORD 'choose-a-strong-password' CREATEDB;
CREATE DATABASE kalakaar OWNER kalakaar;
```

Then in `api/.env` set `DATABASE_URL` (port `5432` for the system cluster):

```
DATABASE_URL=postgresql://kalakaar:choose-a-strong-password@localhost:5432/kalakaar
DJANGO_SECRET_KEY=<long-random-string>
```

#### Option 2 — user-local cluster (no sudo, already running here)

A throwaway PostgreSQL 18 cluster lives at `~/pgdata-kalaka`, listening on
port **5433** with data outside the repo. It was created with:

```bash
export PATH=/usr/lib/postgresql/18/bin:$PATH
initdb -D ~/pgdata-kalaka -U postgres \
  --auth-local=trust --auth-host=scram-sha-256 --pwfile=<pwfile>
pg_ctl -D ~/pgdata-kalaka -l ~/pgdata-kalaka.log \
  -o "-p 5433 -c unix_socket_directories=/tmp" start
createuser -h /tmp -p 5433 -U postgres kalakaar
createdb  -h /tmp -p 5433 -U postgres -O kalakaar kalakaar
psql -h /tmp -p 5433 -U postgres -c "ALTER USER kalakaar PASSWORD '<pw>'; ALTER USER kalakaar CREATEDB;"
```

(`CREATEDB` lets `manage.py test` create its test database.)

Start/stop it again with:

```bash
pg_ctl -D ~/pgdata-kalaka -l ~/pgdata-kalaka.log -o "-p 5433 -c unix_socket_directories=/tmp" start
pg_ctl -D ~/pgdata-kalaka stop
```

`api/.env` already contains the matching `DATABASE_URL` (gitignored).

(Alternatively set `POSTGRES_DB`/`POSTGRES_USER`/`POSTGRES_PASSWORD`/
`POSTGRES_HOST`/`POSTGRES_PORT` and leave `DATABASE_URL` empty.)

Apply migrations and create an admin user:

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver    # API on http://localhost:8000
```

Endpoints: `GET /api/v1/health/`, `GET /api/v1/projects/` (published only),
admin at `/admin/`.

### Local test runs without PostgreSQL

Tests may run against SQLite by pointing `DATABASE_URL` at it explicitly —
this is for tests only, never production:

```bash
DATABASE_URL=sqlite:///db.sqlite3 python manage.py test
```

If neither `DATABASE_URL` nor `POSTGRES_DB` is set, Django refuses to start
(`ImproperlyConfigured`) rather than silently falling back to SQLite.

### Checks

```bash
python manage.py check
python manage.py test
```

## Environment variables

| Variable | App | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | web | canonical site URL |
| `NEXT_PUBLIC_API_URL` | web | API base incl. `/api/v1` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | web | WhatsApp CTA (hidden when empty) |
| `NEXT_PUBLIC_WHATSAPP_MESSAGE` | web | optional prefilled message |
| `DJANGO_SECRET_KEY` | api | Django secret |
| `DJANGO_DEBUG` | api | debug toggle |
| `DJANGO_ALLOWED_HOSTS` | api | allowed hosts, comma-separated |
| `DATABASE_URL` | api | DB connection URL (preferred) |
| `POSTGRES_*` | api | discrete DB vars (alternative) |
| `CORS_ALLOWED_ORIGINS` | api | frontend origins, comma-separated |

Never commit `.env` files or credentials.
