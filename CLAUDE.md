# CLAUDE.md

## Project Overview

Open Media Catalog (OpenMediaCatalog) is a self-hosted media library for a personal Blu-ray collection. It runs as a single Docker container on any home server, with no login (meant for a private network).
It tracks these fields for each movie: title (sorted as "Movie Name, The" but displayed as "The Movie Name"), year, summary, genres, director(s), top-billed cast, US age rating, physical media format, digitized status, market valuation, purchase date (MM/YY) and UPC.
Movies are shown in a streaming-style poster grid sorted by title, or in a sortable list view, with search, a Filters menu (genre, format, digitized status) and collection stats. Clicking a poster opens the movie page, with a view transition between the two.
TMDB lookup fills in the metadata and downloads the posters, which are stored locally. TMDB's terms require the attribution shown in the app footer and README; keep it.
The UI uses high-contrast light and dark themes and works on phones.

## Technology Stack

- **Language:** TypeScript (Node 24)
- **Framework:** React Router v8 (framework mode, SSR), Tailwind CSS v4 + DaisyUI 5
- **Database:** SQLite via Prisma 7 (`@prisma/adapter-better-sqlite3`)
- **Deployment:** Docker container (docker-compose)

### Commands

- `npm run dev`: start the dev server (http://localhost:5173)
- `npm run build` / `npm start`: production build and server
- `npm run typecheck`: generate route types and run `tsc`
- `npm test`: run unit tests (Vitest)
- `npx prisma migrate dev --name <name>`: create and apply a migration
- `npm run db:seed`: seed sample movies
- `docker compose up --build`: run the production container locally

### Environment Variables

- `TMDB_API_KEY`: TMDB v3 API key, used server-side only. Without it, TMDB search is disabled and manual entry still works.
- `DATA_DIR`: directory that holds `library.db` and `posters/`. Defaults to `./data`.

## Development Guidelines

- Write clean, readable, and maintainable code.
- Follow established coding conventions.
- Use descriptive names for variables, functions, and files.
- Keep functions and components focused on a single responsibility.
- Avoid unnecessary complexity and dependencies.
- Reuse existing code whenever practical.
- Do not add unnecessary code comments. Comment only when the logic is not clear from the code itself.

## Project Structure

- Follow the existing project directory structure.
- Keep related files and components organized.
- Separate application logic, configuration, and presentation code.
- Avoid creating unnecessary files or directories.
- Code is organized by feature under `app/features/<feature>/` (library, movies, tmdb, posters). Each feature keeps its own `components/`, types, shared logic and `*.server.ts` modules.
- Route modules in `app/routes/` stay thin: they parse the request, call feature functions and assemble feature components. Business logic does not belong in routes.
- Server-only code lives in `*.server.ts` files. Browser components import types and helpers from non-server files only (e.g. `features/tmdb/types.ts`, not `tmdb.server.ts`).
- App-wide UI goes in `app/components/`; infrastructure and pure helpers go in `app/lib/`.
- Tests sit next to the code they cover as `*.test.ts`.

## Security

- Never hardcode passwords, API keys, or sensitive information.
- Use environment variables for sensitive configuration.
- Validate and sanitize user input.
- Follow secure coding practices.

## Commits
- Never commit until user gives the manual OK. 
- Follow the **Conventional Commits** specification for all commit messages.
- Use the format: `type(scope): description`
- Keep commit messages short, clear, and descriptive.
- Use lowercase for commit types and descriptions.
- Write commit messages in the imperative mood.
- Each commit should represent a single logical change.

### Commit Types

- `feat`: Add a new feature.
- `fix`: Fix a bug.
- `docs`: Update documentation.
- `style`: Make formatting changes without affecting functionality.
- `refactor`: Restructure code without changing functionality.
- `perf`: Improve performance.
- `test`: Add or update tests.
- `build`: Update build systems or dependencies.
- `ci`: Update CI/CD configuration.
- `chore`: Perform maintenance tasks.

### Examples

- `feat(auth): add user login`
- `fix(api): handle invalid requests`
- `docs: update installation guide`
- `refactor(database): simplify queries`
- `chore: update dependencies`

## Pull Requests

- Keep pull requests small, focused, and easy to review.
- Each pull request should address a single feature, bug fix, or logical change.
- Use clear, descriptive titles following the **Conventional Commits** specification.
- Provide a brief summary of the changes made.
- Reference related issues when applicable.
- Ensure all relevant tests pass before creating a pull request.
- Review your own changes before requesting a review.
- Avoid including unrelated changes or unnecessary files.
- Update documentation when functionality changes.
- Resolve merge conflicts before merging.

### PR Title Format

Use the Conventional Commits format:

`type(scope): description`

### PR Description Template

#### Summary
Briefly explain what this pull request changes and why.

#### Changes
- List the main changes.
- Highlight any important implementation details.

#### Testing
- Describe how the changes were tested.
- Note any tests that were not performed.

#### Related Issues
- Reference related issues, if applicable.

### Examples

- `feat(auth): implement user authentication`
- `fix(api): resolve request timeout`
- `docs: improve setup instructions`
- `refactor(database): optimize query structure`

## Testing

- Test new features before considering them complete.
- Verify existing functionality after making changes.
- Fix errors and warnings when possible.
- Include tests for important application logic.

## Documentation

- Keep documentation clear and concise.
- Update documentation when functionality changes.
- Document important configuration settings.
- Provide setup instructions when necessary.

## Agent Instructions

- Read and understand existing code before modifying it.
- Follow the project's established patterns and conventions.
- Make small, focused changes.
- Avoid modifying unrelated code.
- Do not remove existing functionality unless requested.
- Ask for clarification when requirements are unclear.
- Explain significant changes after completing a task.
