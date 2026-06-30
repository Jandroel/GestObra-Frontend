# GestObra Frontend

Aplicación web de **GestObra**, construida con Angular para ofrecer una interfaz operativa de gestión de obras. El frontend permite interactuar con la API de GestObra para administrar proyectos, clientes, trabajadores, materiales, inventario, compras, avances, tareas, bitácoras, costos, paneles e informes.

Repositorio: https://github.com/Jandroel/GestObra-Frontend

## Objetivo del Proyecto

GestObra está pensado para equipos de construcción que necesitan controlar su operación diaria desde una herramienta centralizada. La interfaz prioriza claridad, velocidad de consulta y acciones directas: filtros visibles, tablas compactas, estados resaltados, alertas de stock, seguimiento de tareas, costos por proyecto y un panel con indicadores clave.

Este repositorio contiene exclusivamente el frontend. El backend se mantiene en un repositorio independiente:

```text
https://github.com/Jandroel/GestObra-Backend
```

## Funcionalidades Principales

- Pantalla de inicio de sesión con identidad visual de GestObra.
- Autenticación integrada con la API mediante JWT.
- Guards de autenticación y autorización por rol.
- Layout con barra lateral, barra superior y menú responsive para móvil.
- Administración de usuarios, roles, clientes, trabajadores y proyectos.
- Gestión de materiales, inventario, proveedores y compras.
- Registro de avances, evidencias, tareas y bitácoras diarias.
- Vistas de costos, resumen financiero y gastos adicionales.
- Panel operativo con KPIs, alertas y actividad reciente.
- Reportes operativos.
- Notificaciones tipo toast y diálogos de confirmación.
- Diseño sobrio, denso y orientado al uso administrativo diario.

## Tecnologías

- Angular 18
- TypeScript
- Angular Router
- Reactive Forms
- RxJS
- PrimeIcons
- Karma
- Jasmine

## Estructura General

```text
src/app
  core/       Autenticación, guards, interceptores y servicios base
  layout/     Shell, sidebar, topbar y navegación
  shared/     Componentes y utilidades reutilizables
  features/   Módulos funcionales de la aplicación
```

## Requisitos

- Node.js 20 o superior
- npm
- Backend de GestObra ejecutándose en `http://localhost:8080`

## Configuración

La configuración de desarrollo se encuentra en:

```text
src/environments/environment.development.ts
```

API usada en desarrollo:

```text
http://localhost:8080/api/v1
```

La configuración de producción se encuentra en:

```text
src/environments/environment.ts
```

API usada en producción:

```text
/api/v1
```

El archivo `.env.example` se incluye como referencia para herramientas externas, pero Angular toma la configuración desde los archivos de `src/environments`.

## Instalación

Desde la raíz del repositorio frontend:

```bash
npm install
```

## Ejecución Local

```bash
npm start
```

URL local:

```text
http://localhost:4200
```

## Datos de Desarrollo

El backend puede cargar datos de ejemplo cuando se ejecuta con los perfiles de desarrollo. Por seguridad, las credenciales de acceso no se publican en este README. En un entorno real deben ser entregadas por el administrador del sistema o configuradas en el proceso interno correspondiente.

## Scripts

```bash
npm start
npm run build
npm test
```

Pruebas en modo headless para CI:

```bash
npm test -- --watch=false --browsers=ChromeHeadless
```

## Build

```bash
npm run build
```

La salida de producción se genera en:

```text
dist/gestobra-frontend
```

## Experiencia de Usuario

La interfaz está diseñada para uso operativo: navegación lateral persistente, filtros por módulo, tablas legibles, acciones rápidas, estados visuales y alertas. El login usa una identidad visual más institucional con rojo y negro, manteniendo el enfoque en una herramienta administrativa real y no en una pantalla de demostración.

## CI/CD

El repositorio incluye un workflow de GitHub Actions en:

```text
.github/workflows/ci.yml
```

El pipeline ejecuta:

- Instalación con `npm ci`.
- Pruebas con Chrome Headless.
- Build de producción.

## Ramas

- `main`: rama estable.
- `develop`: rama de integración.

Flujo recomendado:

```bash
git init
git branch -M main
git remote add origin https://github.com/Jandroel/GestObra-Frontend.git

git add .
git commit -m "feat: agregar base del frontend de gestobra"
git push -u origin main

git checkout -b develop
git push -u origin develop
```

Si el remoto ya existe:

```bash
git remote set-url origin https://github.com/Jandroel/GestObra-Frontend.git
```

## Buenas Prácticas de Versionado

No se debe subir al repositorio:

- `node_modules/`
- `dist/`
- `.angular/`
- `.env`
- salida de coverage
- archivos locales de prompts, fases o instrucciones para IA
- credenciales o secretos
