# Boarding Buddy

A mobile-friendly personal boarding and dinner expense tracker for Mihintale.

## Features
- No email/password screen: creates a private Supabase anonymous session automatically
- Animated startup screen followed by the dashboard
- Dinner calendar: tap a date to add/remove a dinner record
- Separate dinner and boarding payments
- Monthly fee rates with historical effective months
- Monthly dashboard and payment history
- CSV export, JSON backup, and JSON restore
- Cloud persistence through Supabase with Row Level Security

## Supabase
Project URL: https://gpingdcratvowblwrnqj.supabase.co

The browser uses the Supabase publishable key. It does not contain a service-role key. Database access is protected by RLS policies scoped to auth.uid().

**One-time setup:** In Supabase Dashboard, open Authentication settings and enable **Allow anonymous sign-ins**. The app then creates an anonymous session automatically, without showing a login form.

Anonymous records are tied to that browser's stored session. Clearing browser data or moving to a different device/browser creates a different anonymous user, so export a JSON backup before switching devices or clearing site data. Use Import JSON to restore a backup.

## Run
Open index.html using a local static server or deploy the repository with GitHub Pages. Set the Supabase Site URL and Redirect URL to the published GitHub Pages URL.

## Initial rates
- Dinner: LKR 200
- Boarding: LKR 15,000/month from December 2026
- No dinner records are pre-filled; enter only meals actually received.
