# Infrastructure Inventory Management System

## Overview

A full-stack enterprise infrastructure inventory management web application for system administrators to manually manage server and VM assets.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + TailwindCSS (dark enterprise theme)
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Charts**: Recharts
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **Auth**: JWT (bcryptjs + jsonwebtoken)
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Default Credentials

- **Admin**: admin@infra.local / admin123
- **Role**: admin (full access)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── infra-inventory/    # React frontend (dark enterprise UI)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── lookup.ts   # Dropdown lookup tables
│           ├── assets.ts   # Main assets table
│           ├── users.ts    # User authentication table
│           └── settings.ts # App settings table
├── scripts/
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Database Schema

### Main Tables
- **assets** - Server/VM inventory with all fields
- **users** - Authentication with roles (admin, read_only, read_write)
- **app_settings** - Key-value store for branding and visibility settings

### Lookup Tables
- **asset_types** - VM, Physical Server
- **os_types** - Linux, Windows, ESXi
- **os_versions** - Linked to os_types via parent_id
- **departments** - IT, DevOps, Security, Application Team
- **server_status** - Alive, Powered Off, Not Alive
- **patching_schedule** - Weekly, Monthly, Quarterly
- **patching_type** - Auto, Manual
- **locations** - DC1, DC2, Azure, AWS, Branch Office

## Application Features

### Pages
1. **Login/Register** - JWT auth, self-signup, two roles
2. **Dashboard** - Stats widgets + Recharts (pie, bar, status charts)
3. **Add Asset** - Full form with all fields including IDRAC, EOL, credentials
4. **View Assets** - Searchable table with filters, pagination, CSV import, password toggle
5. **Inventory Configuration** - Manage all dropdown values in tabbed interface
6. **Settings > Branding** - Change app name and logo
7. **Settings > DB Connectivity** - Test database connection with latency
8. **Settings > Visibility** - Admin-only toggle control for page/feature visibility
9. **User Management** - Admin-only user role management

### User Roles
- **admin** - Full access to everything
- **read_write** - Can add/edit/delete assets
- **read_only** - View only, no modifications

## API Endpoints

- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/register` - Self-signup
- `GET /api/auth/me` - Current user
- `GET/PUT/DELETE /api/auth/users/:id` - User management (admin)
- `GET/POST /api/assets` - List/create assets
- `PUT/DELETE /api/assets/:id` - Update/delete asset
- `POST /api/assets/import` - CSV bulk import
- `GET/POST /api/config/:table` - Manage dropdown values
- `PUT/DELETE /api/config/:table/:id` - Edit/delete dropdown value
- `GET /api/dashboard/summary` - Dashboard statistics
- `GET/PUT /api/settings/branding` - App branding
- `GET/PUT /api/settings/visibility` - Page visibility
- `GET /api/settings/db-check` - Database connectivity check

## TypeScript & Composite Projects

- **Always typecheck from the root**: `pnpm run typecheck`
- **`emitDeclarationOnly`** — only emit `.d.ts` files during typecheck
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API types from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes
