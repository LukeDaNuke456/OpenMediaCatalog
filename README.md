# Open Media Catalog

A self-hosted tracker for a movie collection that runs in a single Docker container.
Browse movies as a streaming-style poster grid or as a sortable list. Each movie can store its title, year, summary, genres, director, lead cast, age rating, format, digitized status, value, purchase date and UPC.
TMDB search fills in posters and details automatically.

## Features

- Poster grid sorted by title. Titles display as "The Dark Knight" and sort as "Dark Knight, The".
- List view with sortable columns.
- Search by title or UPC. A Filters menu narrows by genre, format and digitized status (check several at once), and the sort field and direction sit beside it.
- Collection stats: movie count, percent digitized and total value.
- Add a movie by searching TMDB. Title, year, summary, genres, director, top 8 billed actors, US age rating and poster are prefilled, and posters are saved locally.
- Enter several movies in a row with **Save and add another**, which saves the movie and clears the form for the next one.
- Get a warning before adding a movie that is already in the library (same TMDB movie, or same title and year), with a link to the copy you have. Choose **Save anyway** to add another copy.
- **Refresh all from TMDB** fills in missing directors, cast and age ratings for the whole library, without changing details you already have.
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
A prebuilt image for amd64 (x86-64) is published to GitHub Container Registry on every push to `main`:

```
ghcr.io/lukedanuke456/openmediacatalog:latest
```

### Docker Compose

Save this as `docker-compose.yml` on the server (or paste it into your server dashboard's "import Docker Compose" option), then set your TMDB key and data folder:

```yaml
name: openmediacatalog
services:
  openmediacatalog:
    image: ghcr.io/lukedanuke456/openmediacatalog:latest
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

```bash
docker compose up -d
```

Then open `http://<server-ip>:8085`. Database migrations run automatically every time the container starts.

### Updating

```bash
docker compose pull && docker compose up -d
```

Your data folder is untouched. To stay on a specific release instead of `latest`, use a version tag such as `ghcr.io/lukedanuke456/openmediacatalog:0.4`.
The project is pre-1.0, so expect changes between releases.

### Building from source

```bash
git clone https://github.com/LukeDaNuke456/OpenMediaCatalog.git
cd OpenMediaCatalog
TMDB_API_KEY=your-key-here docker compose up -d --build
```

Data is stored in `./data` next to the compose file by default. Set `OPENMEDIACATALOG_DATA=/path/to/folder` to keep it somewhere else.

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
