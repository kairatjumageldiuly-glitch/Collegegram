# Authentication

The welcome screen uses Clerk’s combined Google/Apple sign-in and sign-up flow. Existing users sign in; new users get an account through the same buttons.

## Local development

1. Select the Collegegram Clerk Development instance and verify that its publishable key belongs to that instance.
2. Set `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` in the local `.env`. Never prefix a secret key with `EXPO_PUBLIC_`. `.env` is ignored by Git.
3. Run `npm run ios` to build and launch the iOS development app. On subsequent runs use `npx expo start --dev-client`.

The configured app identifier is `com.collegegram.app`. The app requests `collegegram://sso-callback`. Verify that this callback is registered in the Collegegram Clerk Development instance before testing OAuth. The custom callback requires this app’s development build, not Expo Go.

Verify Clerk Native API, Google and Apple provider availability, required profile fields, MFA and session tasks in the selected Development instance. These external settings have not been verified for Collegegram. Additional requirements may need a completion UI.

## Session behavior

- `ClerkProvider` uses Clerk’s `tokenCache` backed by the device secure store.
- The app waits for session restoration before showing routes.
- Signed-out users see the welcome screen; signed-in users see the protected account screen.
- Sign-out revokes the active session and returns to the welcome screen.
- Both buttons are locked while a provider flow is running. Cancellation is silent; errors show retryable feedback.
- Client route guards are UI protection only. Future backend endpoints must verify Clerk tokens independently.

## Native provider sheets

The current implementation uses browser OAuth because provider-owned native credentials are not configured. It does not use native Google or Apple sheets.

For native Google, configure your Google Cloud web and iOS OAuth clients, then add `@clerk/expo-google-signin`, its config plugin, and the native Clerk hook. Clerk Expo 4 requires this separate Google package. For native Apple, configure the Apple bundle identifier and Sign in with Apple credentials in Clerk, then use Clerk’s Apple hook. Rebuild after native configuration changes.

See [Clerk Expo quickstart](https://clerk.com/docs/expo/getting-started/quickstart), [Google hook](https://clerk.com/docs/reference/expo/native-hooks/use-sign-in-with-google), and [Apple hook](https://clerk.com/docs/reference/expo/native-hooks/use-sign-in-with-apple).

## Manual acceptance check

1. Tap each provider and cancel; the welcome screen must remain usable.
2. Complete Google or Apple authentication; verify the account name/email and sign-out control.
3. Terminate and relaunch the app; the account must remain signed in.
4. Sign out; navigating directly to `collegegram://home` must return to the welcome screen.
5. Repeat with a new account to verify automatic signup.

Provider credentials and account verification should be entered by the account owner. A provider round-trip is not verified until those steps have completed.
