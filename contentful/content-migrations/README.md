# Content Migrations

Scripts for making programmatic changes to Contentful content type schemas and entries using the [`contentful-migration`](https://github.com/contentful/contentful-migration) library.

> **`contentful-migration` vs `content-management`:** This library shows a plan of changes before executing — you confirm with `Y/N` before anything is applied. Use this in preference to `content-management` wherever possible.

## Setup

```bash
cd contentful/content-migrations
cp .env.example .env   # fill in values
npm install
```

This package has its own lockfile; use `npm ci` for repeatable installs and run
`npm audit` here independently of the parent test package. The UUID override
selects a patched, CommonJS-compatible version for `contentful-migration`.
Remove it once the migration library's dependency range includes a patched
version, validating compatibility before any major library upgrade.

| Variable | Description |
|---|---|
| `DELIVERY_API_KEY` | Contentful delivery API key (for environment) |
| `MANAGEMENT_TOKEN` | Contentful management API token (for user) |
| `SPACE_ID` | Contentful space ID |
| `ENVIRONMENT` | Target environment (e.g. `development`) |

## Running a migration

```bash
npm run migration -- YYYYMMDD-HHMM-description-of-migration.js
```

The tool will display a plan of the changes to be made. Type `Y` to confirm or `N` to abort — **no changes are applied until you confirm**.

## Important: disable any webhooks before migrating

Contentful webhooks fire on every content change. Running a migration with the webhook active will flood the application's Service Bus queue and potentially trigger excessive cache invalidations. Before running any migration:

1. Go to `https://app.contentful.com/spaces/<space_id>/settings/webhooks`
2. Click the webhook for the target environment
3. Set **Active** to `false` and save
4. Run the migration
5. Re-enable the webhook

## Adding a new migration

1. Create a file in `migrations/` following the naming convention: `YYYYMMDD-HHMM-description.js`
2. Write the migration using the `contentful-migration` API (see [official docs](https://www.contentful.com/developers/docs/tutorials/cli/scripting-migrations/) and [examples](https://github.com/contentful/contentful-migration/tree/main/examples))
3. Run it against a non-production environment first to verify the plan

## Existing migrations

| Script | What it does |
|---|---|
| `20261215-1013-add-richtext-type.js` | Adds a new `textBody` content type with fields for `internalName` and `richText` |
| `20261215-1403-remove-unused-fields.js` | Removes unpopulated fields from content types |
| `20261215-1504-add-internal-name.js` | Adds an `internalName` field to all content types and populates it from existing fields |
| `20261230-1145-add-replacement-fields-for-richtext.js` | Adds single-entry reference fields restricted to `textBody`, using the shared rich text replacements configuration |
| `20261230-1146-create-replacement-richtext-entries.js` | Converts source text to rich text in linked `textBody` entries, naming them from the replacement field and parent internal name |
| `20261230-1147-remove-richtext-replaced-fields.js` | Deletes the original fields specified in the shared rich text replacements configuration |
| `20261231-1145-add-name-fields.js` | Adds required Symbol `name` fields to specified content types and populates them from `title`, logging and setting placeholders for empty titles |
| `20261231-1215-make-internal-name-entry-title.js` | Sets `internalName` as the entry display field for all content types in the shared content types helper |
| `20261231-1216-remove-replaced-title-fields.js` | Deletes `title` from the content types listed in its `contentTypeIds` array |

### Removing replaced title fields

Populate `contentTypeIds` in `20261231-1216-remove-replaced-title-fields.js`; list only one type to test first. Before running, verify that its titles have been copied into the replacement fields and run `20261231-1215-make-internal-name-entry-title.js` so `title` is no longer the display field. Check that applications no longer depend on `title` and back up the environment: deleting the field removes its stored values. An empty list is rejected, and rerunning for a type whose `title` has already been removed will fail.

## See also

- [Content management](../content-management/README.md) — fallback for operations the migration library doesn't support
- [Contentful tests](../tests/README.md) — Contentful tools test suite
- [Contentful tooling overview](../README.md)
