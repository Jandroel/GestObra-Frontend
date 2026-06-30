# Frontend Commit Plan

The environment blocked Git initialization, so this file records the recommended branch and commit sequence for the independent `gestobra-frontend` repository.

## Branches

- `main`
- `develop`
- `feature/authentication`
- `docs/initial-readme`
- `ci/initial-pipeline`

## Suggested Commit Sequence

1. `chore: initialize Angular project`
   - Angular workspace config
   - TypeScript config
   - base application bootstrap
   - global styles

2. `feat: add application shell layout`
   - shell layout
   - sidebar
   - topbar
   - breadcrumbs placeholder

3. `feat: implement login page`
   - login component
   - reactive form
   - design system usage
   - demo credential display for development only

4. `feat: add authentication service`
   - auth models
   - token storage
   - auth service
   - API error service

5. `feat: add auth guard and token interceptor`
   - auth interceptor
   - error interceptor
   - auth guard
   - role guard
   - permission guard

6. `feat: add role-based navigation`
   - role-aware sidebar items
   - dashboard foundation
   - users view
   - roles view
   - access denied and not found pages

7. `docs: add frontend setup instructions`
   - `README.md`
   - `.env.example`
   - `LICENSE`
   - commit plan

8. `ci: add frontend GitHub Actions workflow`
   - `.github/workflows/ci.yml`
   - Dockerfile
   - Nginx config

## Notes

- Keep `develop` as the integration branch.
- Merge `feature/authentication` into `develop` after build and tests pass.
- Merge `develop` into `main` only for a stable Phase 1 milestone.

## Phase 2 Suggested Commits

1. `feat: add clients management pages`
2. `feat: add projects management pages`
3. `feat: add workers management pages`
4. `feat: add project worker assignment flow`
5. `test: add project management form tests`
6. `docs: update frontend project management guide`

## Phase 5 Suggested Commits

1. `feat: add live dashboard`
   - KPI cards, project status chart, budget risk, alerts and recent activity.

2. `feat: add costs pages`
   - Costs overview.
   - Project cost detail and additional expense form.

3. `feat: add reports workspace`
   - Report selector, filters, reusable report table and export action.
   - Project-scoped report route.

4. `test: cover phase 5 frontend components`
   - Budget usage bar and report table rendering.

5. `docs: document costs dashboard reports frontend`
   - README routes, modules, roles and validation notes.

## Phase 6 Suggested Commits

1. `fix: add final routing polish`
   - Project workers route.
   - Forbidden and not-found aliases.

2. `ci: finalize frontend workflow`
   - Use dependency installation compatible with the current repository files.

3. `test: add final guard smoke tests`
   - Auth guard and role guard tests.

4. `docs: complete frontend technical docs`
   - Architecture, design system, routing, API integration, testing, deployment and release checklist.

5. `docs: complete frontend README for release`
   - Final routes, CI/CD, testing and documentation links.
