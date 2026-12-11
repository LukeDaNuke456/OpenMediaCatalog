# Movie Library

A self-hosted tracker for a Blu-ray collection, built to run on a ZimaOS home server.
Browse movies as a streaming-style poster grid or as a sortable list. Each movie can store its title, year, summary, genres, format, ripped status, value, purchase date and UPC.
TMDB search fills in posters and details automatically.

## Features

- Poster grid sorted by title. Titles display as "The Dark Knight" and sort as "Dark Knight, The".
- List view with sortable columns.
- Search by title or UPC; filter by genre, format and ripped status.
- Header stats: movie count, percent ripped and total collection value.
- Add a movie by searching TMDB. Title, year, summary, genres and poster are prefilled, and posters are saved locally.
- Every field is editable, and you can enter movies by hand without TMDB.
- Light and dark themes.

## TMDB API key

1. Create a free account at [themoviedb.org](https://www.themoviedb.org/).
2. Go to **Settings → API** and request an API key (personal use).
3. Use either the **API Key** (v3) or the **API Read Access Token**. Both work.

Without a key, the app still works; only TMDB search is turned off.

## Deploy on ZimaOS

The app runs as a single Docker container. The database (`library.db`) and posters live in one data folder.

1. Copy this project to the server. For example, from your Mac:
   ```bash
   rsync -av --exclude node_modules --exclude data --exclude build ./ zima:/DATA/AppData/movietracker-src/
   ```
2. SSH into the server and build the image there, so it matches the server's CPU architecture:
   ```bash
   cd /DATA/AppData/movietracker-src
   docker build -t movietracker:latest .
   ```
3. In the ZimaOS dashboard, use the **+** button to install a custom app, choose to import a Docker Compose file, and paste the file below (menu names vary a little between ZimaOS versions). Set your key in place of `your-key-here`:
   ```yaml
   name: movietracker
   services:
     movietracker:
       image: movietracker:latest
       container_name: movietracker
       restart: unless-stopped
       ports:
         - "8085:3000"
       environment:
         TMDB_API_KEY: your-key-here
         DATA_DIR: /data
       volumes:
         - /DATA/AppData/movietracker:/data
   ```
   Or, from the source folder over SSH:
   ```bash
   TMDB_API_KEY=your-key-here MOVIETRACKER_DATA=/DATA/AppData/movietracker docker compose up -d --build
   ```
4. Open `http://<zima-ip>:8085`.

Database migrations run automatically every time the container starts.

### Updating

Copy the new source over, rebuild the image (`docker build -t movietracker:latest .`), then restart the app from the ZimaOS dashboard. Your data stays in `/DATA/AppData/movietracker`.

### Backups

Everything is in the data folder. Stop the container, then copy `/DATA/AppData/movietracker` (it holds `library.db` and `posters/`).

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `TMDB_API_KEY` | _(empty)_ | TMDB v3 key or read access token. Empty turns off TMDB search. |
| `DATA_DIR` | `./data` (`/data` in Docker) | Folder for `library.db` and `posters/` |
| `PORT` | `3000` | Port the server listens on inside the container |

## Development

Requires Node 24.

```bash
npm install
cp .env.example .env              # add your TMDB key
npx prisma migrate dev            # create data/library.db
npm run db:seed                   # optional sample movies
npm run dev                       # http://localhost:5173
```

Other commands:

- `npm run typecheck`: route type generation plus TypeScript
- `npm test`: unit tests (Vitest)
- `npx prisma migrate dev --name <change>`: after editing `prisma/schema.prisma`
- `npm run build && npm start`: run a production build locally

### Stack

React Router v8 (framework mode, server-rendered) · Tailwind CSS v4 + DaisyUI 5 · SQLite via Prisma 7 (`@prisma/adapter-better-sqlite3`) · TypeScript · Docker.

### Project layout

```
app/
  routes/            thin route modules: loader/action + page assembly only
  features/
    library/         browsing: filters.ts (URL <-> filters), library.server.ts (list/stats queries),
                     components/ (PosterGrid, MovieTable, FilterBar, SearchInput, LibraryStats, ViewToggle, EmptyState)
    movies/          one movie: types.ts, validation.ts, formValues.ts, useMovieFormValues.ts,
                     movies.server.ts (data access), movieService.server.ts (save/delete + posters),
                     components/ (MovieForm, MovieDetails, FormPoster, DeleteMovieButton)
    tmdb/            types.ts (shared), tmdb.server.ts (API client), components/TmdbSearch
    posters/         storage.server.ts (download/delete files), components/Poster
  components/        app-wide UI: Page, AppHeader, ThemeToggle, FieldError
  lib/               infrastructure and pure helpers: db.server, env.server, format, sortTitle
prisma/              schema, migrations and seed script
```
