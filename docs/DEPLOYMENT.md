# Frontend Deployment

## Local Development

```bash
npm install
npm start
```

Local URL:

```text
http://localhost:4200
```

## Production Build

```bash
npm run build
```

The production environment uses:

```text
/api/v1
```

This supports deploying frontend and backend behind the same reverse proxy.

## Docker

```bash
docker build -t gestobra-frontend .
docker run --rm -p 4200:80 gestobra-frontend
```

The Nginx config serves Angular routes through `try_files ... /index.html`.

## CI/CD

Workflow:

```text
.github/workflows/ci.yml
```

The workflow checks out the repo, sets up Node 20, installs dependencies, runs tests and builds the production bundle.
