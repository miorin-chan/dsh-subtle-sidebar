# Agent Guidelines

Bundle-specific rules for `@miorin/dsh-subtle-sidebar`, supplementing the enclosing workspace `AGENTS.md`,
`AGENTS.local.md`, `plugins/AGENTS.md`, and `.agents/skills/`.

## Scope

This bundle collapses the left sidebar on startup.
The [maintenance guide](docs/README.md) records the startup seam and verification.

## Documentation and locales

- Read [DESIGN.md](DESIGN.md) before changing product behavior, and index implementation notes
  and verification records in [docs/README.md](docs/README.md).
- Maintain all eight locales (`en`, `zh`, `ja`, `de`, `es`, `fr`, `pt`, `ru`) together across `locale/*.json`.
  The plugin adds no runtime text or controls, so `locale/*.json` holds only Plugin Manager metadata.
- Screenshots are defined in `scripts/shots.mts`; refresh them with `npx @miorin/dsh-plugin-shots --write`.
