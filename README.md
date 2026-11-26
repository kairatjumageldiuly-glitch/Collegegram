# Collegegram

Collegegram is an international social network for college students to connect, share posts, publish stories, discover other students, and communicate.

## Languages

The app supports **English** (the fallback and default for unsupported device languages), **Kazakh**, and **Russian**. On first launch it uses the device language when supported. A selection made in Edit Profile or Settings takes effect immediately and is saved with AsyncStorage for later launches.

## Features

- Clerk registration and sign-in, with authenticated app routes.
- Student profiles with an optional College field, profile editing, and profiles visible to other members.
- Home feed, search and Explore for posts and students.
- Photo or video posts through New Post, plus separate photo Story publishing and viewing.
- Likes, comments, and private chat.
- Language selection in Edit Profile and Settings.
- Settings for profile and account actions, including sign-out and account deletion requests.
- Sentry error reporting, structured logs, a diagnostics test screen, and an in-app feedback form.

Some Settings rows display an unavailable message; they are not implemented account, notification, or privacy controls.

## Technology

Versions below are declared in [`package.json`](package.json):

| Technology | Declared version | Role |
| --- | --- | --- |
| React Native | `0.86.3` | Mobile UI |
| Expo SDK | `~57.0.21` (SDK 57) | App runtime and tooling |
| Expo Router | `~57.0.20` | File-based routes and native tabs |
| TypeScript | `~6.0.3` | Static type checks |
| Clerk (`@clerk/expo`) | `^4.6.6` | Authentication |
| Convex | `^1.45.0` | Backend and reactive data |
| Sentry (`@sentry/react-native`) | `^8.26.0` | Error reporting, logs, and feedback |
| i18next / react-i18next | `^27.2.2` / `^18.0.3` | Translations |
| AsyncStorage | `2.2.0` | Saved language choice |
| EAS Build | CLI requirement `>= 18.0.0` in [`eas.json`](eas.json) | Cloud builds |

## Local setup on Windows

Use PowerShell:

```powershell
git clone https://github.com/kairatjumageldiuly-glitch/Collegegram.git
Set-Location Collegegram
npm ci
Copy-Item .env.example .env
notepad .env
```

Fill in the Collegegram-specific variables listed in `.env.example` before starting Expo. The example file is a list of names and placeholders, not a source of working credentials. Ask a Collegegram project administrator for access to the correct development services. Do not copy credentials from Codexgram or another app.

Start the development server:

```powershell
npm run start:dev
```

This script runs `expo start --dev-client` for an installed development build. `npm start` runs the standard Expo server. The development server is needed for development builds; an EAS Preview build packages the JavaScript and runs without Metro.

Useful checks:

```powershell
npm run typecheck
npm test
```

## Backend and environment

Collegegram uses its **own Clerk and Convex projects**. `app.config.js` validates the identifiers and URLs before Expo starts or builds. Set these names for local development and in the appropriate EAS environment for cloud builds:

| Variable name | Purpose |
| --- | --- |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | Collegegram Clerk client key |
| `EXPO_PUBLIC_CONVEX_URL` | Convex cloud URL |
| `EXPO_PUBLIC_CONVEX_SITE_URL` | Matching Convex site URL |
| `EXPO_PUBLIC_SENTRY_DSN` | Collegegram Sentry client DSN |
| `SENTRY_ORG`, `SENTRY_PROJECT` | Sentry build integration; project must be `collegegram` |
| `COLLEGEGRAM_EAS_PROJECT_ID` | Existing Collegegram EAS project ID |
| `EXPO_PUBLIC_PRIVACY_POLICY_URL`, `EXPO_PUBLIC_TERMS_OF_SERVICE_URL` | Optional approved HTTPS legal links |

`CONVEX_DEPLOYMENT` identifies the local Convex deployment. Backend administration also uses names such as `CLERK_JWT_ISSUER_DOMAIN` and `CONVEX_DEPLOY_KEY`; these are not client-side `EXPO_PUBLIC_*` variables. Keep cloud build variables in the selected EAS environment (`development`, `preview`, or `production`). Confirm that each environment points to the intended Collegegram services before building.

## Android and iOS Preview builds

The repository is linked to the existing EAS project `@collegegram/collegegram` (project ID `575fb797-09cc-45b4-9214-765344ae9af8`). The `preview` profile in `eas.json` uses internal distribution and the EAS `preview` environment; it is not a development-client profile. Android internal distribution produces an installable APK. Existing Android signing credentials should be reused through EAS.

```powershell
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform ios --profile preview
```

The iOS command describes the configured Preview profile; **an iOS Preview build has not been verified for this project**. Distributing an iOS build to devices requires an Apple Developer account and appropriate signing and device provisioning.

## Sentry diagnostics and feedback

Sentry initializes in `src/app/_layout.tsx` with structured logs and the feedback integration. The Sentry Expo plugin is added by `app.config.js`, and `metro.config.js` configures source-map integration. Default PII collection is disabled.

Open **Profile → Settings → Diagnostics → Sentry test** to generate synthetic errors and logs. The screen displays a run ID; filter Sentry events by `source:sentry_test` and correlate them with `test_run_id`. The test scenarios do not intentionally modify account data or crash the app. **A successful local queue flush only means the SDK sent its queue; it does not prove that Sentry ingested or displayed the events.** Check the Sentry dashboard for actual delivery.

Settings also offers **Share feedback** and **Report a problem**, which open Sentry's in-app feedback form. The form has optional name and email fields. Release source-map uploads require a valid private `SENTRY_AUTH_TOKEN` in the relevant build environment.

## Security

- Never commit `.env`, `.env.local`, credentials, private keys, or Keystores. The repository ignore rules exclude local environment files.
- Never expose `CLERK_SECRET_KEY`, `SENTRY_AUTH_TOKEN`, or `CONVEX_DEPLOY_KEY` in code, logs, screenshots, or documentation values.
- Keep `SENTRY_AUTH_TOKEN` outside all `EXPO_PUBLIC_*` variables; those variables are bundled into the client app.
- Use Collegegram-only credentials. Never reuse Codexgram credentials.
- Never run development seed operations against Production. Seed scripts require an explicitly approved Collegegram Development deployment.

## Project layout

| Path | Purpose |
| --- | --- |
| `src/app/` | Expo Router routes, including native tabs, settings, post and Story composers, chats, and member profiles |
| `src/components/` | Shared screens, layouts, controls, and live social UI |
| `src/context/` | Client providers and session/feed/message state |
| `src/hooks/` | Reusable application hooks |
| `src/lib/` | Client configuration, data helpers, uploads, and form logic |
| `src/locales/` | English, Kazakh, and Russian translations and language persistence |
| `convex/` | Collegegram backend schema, functions, authentication configuration, and tests |
| `assets/` | Bundled images and icons |
| `scripts/` | Project scripts, including guarded demo seeding |
| `app.json`, `app.config.js`, `eas.json` | Expo identity, validated runtime configuration, and EAS build profiles |
