# Contentful Tooling

A collection of Node.js, TypeScript, and Python tools for managing the Contentful CMS content that powers the Plan Technology for Your School service. These tools are used by the development team to configure webhooks, migrate content schemas, inspect user journey logic, validate content quality, and generate QA test artefacts.

## Tools

| Directory | Language | Purpose |
|---|---|---|
| [`content-management/`](content-management/README.md) | Node.js | Immediate CRUD operations on Contentful entries via the Management API |
| [`content-migrations/`](content-migrations/README.md) | Node.js | Schema migrations with plan/confirm step (prefer this over `content-management`) |
| [`tests/`](tests/README.md) | Node.js / Jest | Shared test suite for all the Node.js tools above |

## Running tests

All Jest tests for the Node.js tools run from this directory:

```bash
cd contentful
npm install
npm run test
```

The test suite covers `content-management` and `content-migrations`. See [`tests/README.md`](tests/README.md) for debugging instructions.

## Contentful environment management

> Before running any migration or management script against a live environment, disable any Contentful webhooks for that environment first. Active webhooks will flood the application's Service Bus queue during bulk operations.
>
> See [`content-migrations/README.md`](content-migrations/README.md#important-disable-the-webhook-before-migrating) for the disable/re-enable procedure.

### Choosing the right tool

| Task | Tool to use |
|---|---|
| Schema changes (add/remove fields, change validations) | `content-migrations` |
| Entry CRUD that `contentful-migration` doesn't support (e.g. deletion) | `content-management` |
