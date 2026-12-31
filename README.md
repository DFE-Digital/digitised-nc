# Digitised NC

A .NET 10 ASP.NET Core MVC starting point for Digitised NC. The home page renders
Hello World using a DfE-branded shell, GOV.UK components and locally hosted Inter
fonts.

## Prerequisites

- .NET 10 SDK. The repository SDK configuration selects a stable .NET 10 feature
	band, starting at 10.0.100, rather than inheriting user-level SDK settings.
- Node.js 22.22.2 or Node.js 24 LTS, with npm. Node is build-time tooling only.
- For Visual Studio, a version supporting .NET 10 with the ASP.NET and web
	development workload.

## Project Structure

| Location | Responsibility |
| --- | --- |
| `src/DigitisedNc.Web` | MVC controllers, Razor views, application startup and serving static assets |
| `src/DigitisedNc.Web.Node` | Separate npm package that compiles frontend assets |
| `src/DigitisedNc.Web/wwwroot/frontend` | Generated CSS, JavaScript, images, fonts and licence notices; ignored by Git |

The solution includes the web project and a solution folder containing frontend
source files for discoverability in Visual Studio. Frontend source belongs in
the Node package, not in generated `wwwroot` files.

## Build and Run

From the repository root in PowerShell:

```powershell
Set-Location src/DigitisedNc.Web.Node
npm ci
npm run build
Set-Location ../..
dotnet build digitised-nc.slnx
dotnet run --project src/DigitisedNc.Web --no-build --launch-profile http
```

Open <http://localhost:5158>.

The frontend build must finish **before** .NET build or publish starts so .NET's
static-asset discovery includes the generated files. MSBuild does not invoke npm.
Build and publish fail with npm instructions when required generated files are
missing. This check detects missing output, not stale output: after editing
SCSS/JavaScript, updating frontend packages, or switching branches, rerun
`npm run build` and rebuild .NET. Run `npm ci` again when the lockfile changes.

For Visual Studio, first run the npm commands above, open the solution, set
`DigitisedNc.Web` as the startup project and choose the `http` launch profile.
F5 builds .NET but deliberately does not rebuild frontend assets.

The optional `https` launch profile uses <https://localhost:7013>. If the local
certificate is not trusted, run `dotnet dev-certs https --trust` interactively.
HTTP-only development may log a missing HTTPS redirect-port warning; production
hosting must provide its HTTPS configuration.

## Frontend Build

`esbuild.config.js` resolves paths relative to itself, compiles into its ignored
`out` directory, then replaces only the generated `wwwroot/frontend` directory
after successful compilation and staging. It never cleans other web assets.

- `styles/scss/application.scss` loads Inter, GOV.UK and DfE styles, followed by
	application styles. The GOV.UK page-width setting matches DfE's 1200px shell.
- `scripts/app.js` enables GOV.UK progressive enhancement and initialises its
	components once. The static DfE header has no menu/search controls, so DfE
	JavaScript is not required yet; add its appropriate initialisation when
	introducing interactive DfE components.
- Inter regular and bold Latin fonts are bundled locally; no external font
	request is required. Review branding/typeface requirements if the eventual
	hosting domain changes.
- Design-system images and font files have separate output locations to avoid
	filename collisions. Licence notices are included in generated output.
- The custom Razor layout references one combined stylesheet and one ES-module
	script, with content-based version query strings. GOV.UK tag helpers are
	registered, but their embedded frontend asset hosting is disabled so Node
	remains the sole asset producer.

### Pinned Versions

| Package | Version |
| --- | --- |
| `GovUk.Frontend.AspNetCore` (NuGet) | 3.5.1 |
| `govuk-frontend` | 5.14.0 |
| `dfe-frontend` | 2.0.1 |
| `@fontsource/inter` | 5.3.0 |
| `esbuild` | 0.28.2 |
| `esbuild-sass-plugin` | 3.7.0 |
| `sass` | 1.107.1 |

The tag-helper 3.5.1 release targets GOV.UK Frontend 5.14.0, which satisfies DfE
Frontend 2.0.1's GOV.UK 5.x dependency. This pairing has been built and exercised
on .NET 10. It is intentional rather than selecting each package's latest major
independently. Review tag-helper markup, DfE compatibility and JavaScript APIs
together before upgrading. Commit the npm lockfile; do not commit generated
assets or `node_modules`.

## Publish

After building frontend assets, from the repository root:

```powershell
dotnet publish src/DigitisedNc.Web/DigitisedNc.Web.csproj -c Release -o artifacts/publish
dotnet ./artifacts/publish/DigitisedNc.Web.dll --urls http://localhost:5159 --contentRoot "$PWD/artifacts/publish"
```

The second command is a local Production-environment smoke check, not a
deployment configuration. The published output contains its frontend assets
and needs the ASP.NET Core 10 runtime, but not Node or the source tree. No
deployment infrastructure or CI pipeline is included yet.

## Verification

The setup was checked with .NET SDK 10.0.403, Node 22.22.2 and npm 10.9.7:

- Lockfile installation, frontend compilation, Debug build and Release publish.
- Missing-output failures for both build and `publish --no-build`.
- Development and standalone published home-page rendering and local assets.
- Desktop (1280px) and mobile (375px) browser layouts, with no overflow, failed
	asset requests or JavaScript errors.
- Local Inter font and logo loading, rendered tag helper and keyboard skip-link
	focus, including mobile with JavaScript disabled.
- Safe error-page presentation without template development instructions. A
	deliberately thrown production exception was not introduced for testing.

These are setup smoke checks, not a committed automated test suite or a full
accessibility audit. There are no test projects or GitHub workflows at this
stage. Before a public release, add the necessary service policies and perform
accessibility, security and operational reviews.

If package changes cause missing assembly errors in an existing build output,
run `dotnet clean -c Release` (or Debug as appropriate), then rebuild. A missing
frontend-assets error instead requires the npm build, not a .NET clean.

## Future Contentful and Redis Integration

Keep controllers and Razor views focused on presentation. When content-backed
features are introduced, add application services behind interfaces, a
Contentful data adapter, and a Redis-backed cache decorator using cache-aside
behaviour. Compose implementations through dependency injection in the web
project; do not couple controllers directly to Contentful or Redis clients.

Create additional application/infrastructure projects when those boundaries have
real implementations. Content models, cache keys, TTLs, invalidation and failure
behaviour should be designed with the first content feature. No placeholder
libraries, integration packages, credentials, authentication or SQL components
have been added to this scaffold.