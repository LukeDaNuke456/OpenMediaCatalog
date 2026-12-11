# Open Media Catalog

A self-hosted tracker for a movie collection that runs in a single Docker container.
Browse movies as a streaming-style poster grid or as a sortable list. Each movie can store its title, year, summary, genres, format, ripped status, value, purchase date and UPC.
TMDB search fills in posters and details automatically.

## Features

- Poster grid sorted by title. Titles display as "The Dark Knight" and sort as "Dark Knight, The".
- List view with sortable columns.
- Search by title or UPC. A Filters menu narrows by genre, format and ripped status (check several at once), and the sort field and direction sit beside it.
- Collection stats: movie count, percent ripped and total value.
- Add a movie by searching TMDB. Title, year, summary, genres and poster are prefilled, and posters are saved locally.
- Every field is editable, and you can enter movies by hand without TMDB.
- High-contrast light and dark themes, and a layout that fits phones.
- Smooth page transitions: posters glide between the grid and the movie page.

## TMDB API key

1. Create a free account at [themoviedb.org](https://www.themoviedb.org/).
2. Go to **Settings → API** and request an API key (personal use).
3. Use either the **API Key** (v3) or the **API Read Access Token**. Both work.

Without a key, the app still works; only TMDB search is turned off.

## Deploy with Docker

The app runs as a single container. The database (`library.db`) and posters live in one data folder, mounted at `/data`.

On the machine that will run it (build there, so the image matches its CPU architecture):

```bash
git clone https://github.com/LukeDaNuke456/OpenMediaCatalog.git
cd OpenMediaCatalog
TMDB_API_KEY=your-key-here docker compose up -d --build
```

Then open `http://<server-ip>:8085`.

Data is stored in `./data` next to the compose file by default. To keep it somewhere else, set `OPENMEDIACATALOG_DATA`:

```bash
TMDB_API_KEY=your-key-here OPENMEDIACATALOG_DATA=/path/to/openmediacatalog-data docker compose up -d --build
```

Database migrations run automatically every time the container starts.

If your server has a dashboard that installs apps from a Docker Compose file, build the image first (`docker build -t openmediacatalog:latest .`) and import a compose file like this one:

```yaml
name: openmediacatalog
services:
  openmediacatalog:
    image: openmediacatalog:latest
    container_name: openmediacatalog
    restart: unless-stopped
    ports:
      - "8085:3000"
    environment:
      TMDB_API_KEY: your-key-here
      DATA_DIR: /data
    volumes:
      - /path/to/openmediacatalog-data:/data
```

### Updating

Pull the latest code and rebuild: `git pull && docker compose up -d --build`. Your data folder is untouched.

### Backups

Everything is in the data folder. Stop the container, then copy the folder (it holds `library.db` and `posters/`).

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
                     components/ (PosterGrid, MovieTable, FilterBar, FiltersDropdown, SearchInput,
                     LibraryStats, ViewToggle, EmptyState)
    movies/          one movie: types.ts, validation.ts, formValues.ts, useMovieFormValues.ts,
                     movies.server.ts (data access), movieService.server.ts (save/delete + posters),
                     components/ (MovieForm, MovieDetails, FormPoster, DeleteMovieDialog)
    tmdb/            types.ts (shared), tmdb.server.ts (API client), components/TmdbSearch
    posters/         storage.server.ts (download/delete files), components/Poster
  components/        app-wide UI: Page, AppHeader, AppFooter, ThemeToggle, FieldError
  lib/               infrastructure and pure helpers: db.server, env.server, format, sortTitle
prisma/              schema, migrations and seed script
```

## Credits and license

Movie data and posters come from [The Movie Database (TMDB)](https://www.themoviedb.org/).
This product uses the TMDB API but is not endorsed or certified by TMDB.

Released under the [MIT License](LICENSE).
