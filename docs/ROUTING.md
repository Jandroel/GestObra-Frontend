# Frontend Routing

Routes are defined in:

```text
src/app/app.routes.ts
```

## Public Route

- `/login`

## Private Routes

- `/dashboard`
- `/users`
- `/roles`
- `/clients`
- `/clients/:id`
- `/projects`
- `/projects/:id`
- `/projects/:id/workers`
- `/projects/:id/progress`
- `/projects/:id/tasks`
- `/projects/:id/daily-logs`
- `/projects/:id/costs`
- `/projects/:id/reports`
- `/workers`
- `/workers/:id`
- `/materials`
- `/materials/:id`
- `/materials/:id/kardex`
- `/inventory/summary`
- `/inventory/movements`
- `/suppliers`
- `/suppliers/:id`
- `/purchases`
- `/purchases/:id`
- `/progress`
- `/tasks`
- `/daily-logs`
- `/costs`
- `/reports`
- `/access-denied`
- `/forbidden`
- `/not-found`

The wildcard route renders the not-found component.

## Guards

- `authGuard` protects the private shell.
- `roleGuard` enforces route role metadata.

Backend `@PreAuthorize` remains the final authority for access control.
