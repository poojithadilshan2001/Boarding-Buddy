# Boarding Buddy Android build

The Android build is a standalone Capacitor app.

## Accounts and data
- Use one email address and password for the account.
- Sign in once on a device; the Supabase session is persisted locally so the app opens directly on later launches.
- On another device, use the same email and password to access the same Supabase records.
- Create account is available for a new email. If the email already owns records, use that existing account rather than creating a second account.
- Forgot password sends one password-reset email. Open it to set a new password; this is only needed when the password is forgotten.
- RLS remains enabled and scopes database records to the authenticated user.

The email address used for the existing boarding records already belongs to a confirmed account with dinner records. Do not create a duplicate account for that same email.

## Local dinner reminder
- A daily 9:00 PM dinner reminder is scheduled locally on the phone.
- It can appear while the app is closed and does not depend on a push server.
- Android notification permission and exact-alarm access are required for a punctual reminder.

## Deep links
Keep the GitHub Pages Site URL configured in Supabase Auth. Add this redirect URL for Android email confirmation/password recovery:

`boardingbuddy://auth-callback`

## Build
GitHub Actions builds a debug-signed APK and attaches it to a GitHub Release. This is a direct-install APK, not a Google Play Store production release.
