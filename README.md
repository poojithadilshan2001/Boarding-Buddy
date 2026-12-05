# Boarding Buddy

A simple personal boarding and dinner expense tracker.

## What it does
- Dashboard: dinner charges, boarding fee, payments and remaining balance
- Dinner calendar: tap a date to mark dinner received or remove the tick
- Payments: record the date, amount and whether it was for dinner or boarding
- History: review earlier months and payment records
- Monthly rates: keep the applicable dinner and boarding rates by month
- CSV export and JSON backup/restore
- Supabase cloud storage with Row Level Security

## Access and privacy
- No password is required.
- On a device that has not been used before, enter the account email and open the one-time sign-in link sent to that email.
- Once connected, the browser remembers the session and opens the dashboard directly next time.
- If an older anonymous session already contains records, use Settings → Access on other devices → Connect email. Confirm the email link to keep those existing records under the same account.
- Do not share the sign-in email link with anyone. It grants access to the account.

Records are scoped to the signed-in Supabase user using RLS. The frontend contains only the Supabase publishable key, never a service-role key.

## Supabase project
Project URL: https://gpingdcratvowblwrnqj.supabase.co

The deployed GitHub Pages URL is configured as the Supabase Site URL and allowed redirect URL.

## Initial rates
- Dinner: LKR 200
- Boarding: LKR 15,000/month from December 2026
- No dinner records are pre-filled; only mark meals actually received.
