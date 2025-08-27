# Backend Restricted Files

- Never modify files in:
  - `obj/`
  - `bin/`
  - `Migrations/` (without developer confirmation)
  - `.vs/`
- Avoid editing:
  - `appsettings.Production.json`
  - `launchSettings.json` (except for local environment config)
- Do not push:
  - `.user` or `.suo` files
  - `.pfx`, `.key`, `.env` files
- Ignore database backup files (`*.bak`, `*.mdf`, `*.ldf`)
