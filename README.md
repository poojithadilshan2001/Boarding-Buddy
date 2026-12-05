# Boarding Buddy

A mobile-friendly personal boarding and dinner expense tracker for Mihintale.

## Features
- Email/password sign-in using Supabase Auth
- Dinner calendar: tap a date to add/remove a dinner record
- Separate dinner and boarding payments
- Monthly fee rates with historical effective months
- Monthly dashboard and payment history
- CSV and JSON export
- Cloud persistence through Supabase with Row Level Security

## Supabase
Project URL: https://gpingdcratvowblwrnqj.supabase.co

The browser uses the Supabase publishable key. It does not contain a service-role key. Database access is protected by RLS policies scoped to auth.uid().

## Run
Open index.html using a local static server or deploy the repository with GitHub Pages. In Supabase Authentication settings, ensure email sign-up is enabled. If email confirmation is enabled, confirm the registration email before signing in.

## Initial rates
- Dinner: LKR 200
- Boarding: LKR 15,000/month from December 2026
- No dinner records are pre-filled; enter only meals actually received.
