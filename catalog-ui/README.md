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

Open the UI at <http://localhost:5173>. The API is proxied through the frontend at
`/api` and remains available on port `8080`; PostgreSQL is available at port `5432`.
For compatibility with the existing local development setup, the default database
password is `12345678`; set `POSTGRES_PASSWORD` to override it. Set `FRONTEND_PORT`
or `BACKEND_PORT` if ports `5173` or `8080` are already in use.
