# Boarding Buddy Android build

This repository builds a standalone Android app with Capacitor.

- The Android app bundles the current `index.html` from the repository.
- Dinner entries, payments and monthly rates continue to sync with the existing Supabase project.
- The 9:00 PM reminder is scheduled locally on the phone; it does not require the server to send a push notification.
- Email magic links return to the installed app through the `boardingbuddy://auth-callback` deep link.

## Supabase Auth redirect

Keep the current GitHub Pages Site URL. Add this exact value to Supabase Dashboard → Authentication → URL Configuration → Redirect URLs:

`boardingbuddy://auth-callback`

The redirect is required for sign-in links opened from the Android app.

## Android reminder permissions

On first use, Android asks for notification permission. Android 12+ also needs the user to allow the app under **Alarms & reminders** for an exact 9:00 PM reminder. If either permission is denied, open the reminder section in Settings and retry.

## Build

The GitHub Actions workflow builds a debug-signed APK on pushes to the app source, then publishes it as a GitHub Release asset. It can also be started manually from Actions → Build Boarding Buddy Android APK.

The APK installs as a standalone Android app. It is not yet a Google Play Store publication or a production Play-signed release.
