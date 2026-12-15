# Catalog UI

React and TypeScript frontend for the catalog API, built with Vite.

```sh
npm install
npm run dev
```

Run `npm run typecheck` to check TypeScript or `npm run build` to type-check and create a production build.

## Run the full stack with Docker Compose

From the repository root, run:

```sh
docker compose up --build
```

Open the UI at <http://localhost:5173>. The API is available at <http://localhost:8080>;
PostgreSQL is available at port `5432`. For compatibility with the existing local
development setup, the default database password is `12345678`; set `POSTGRES_PASSWORD`
to override it. If port `8080` is already in use, set `BACKEND_PORT` in your shell before
running Compose; the UI will use the selected port for API requests.
