# Frontend Architecture

GestObra frontend is an Angular standalone-component application organized by feature.

## Structure

```text
src/app
  core/
  shared/
  layout/
  features/
```

## Core

- auth guards
- auth and error interceptors
- auth, user, role and permission services
- API error handling

## Shared

- page header
- loading and empty states
- money cells
- status and stock badges
- HTTP parameter utilities

## Layout

- private shell
- sidebar
- topbar
- breadcrumbs placeholder

## Features

Implemented feature areas:

- auth
- dashboard
- users and roles
- clients, projects, workers and project workers
- materials, inventory, suppliers and purchases
- progress, evidence upload, tasks and daily logs
- costs and reports

## Conventions

- Services own HTTP integration.
- Pages own screen-level state and forms.
- Components are standalone and imported where used.
- API models are grouped by feature and aligned with backend DTOs.
- Route access is enforced by guards and mirrored by backend role checks.
