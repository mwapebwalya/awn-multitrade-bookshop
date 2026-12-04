# AWN Multitrade backend setup

This site uses Supabase for its shared PostgreSQL catalogue, private manager
authentication, public book-cover storage, and customer WhatsApp enquiries.
Customer checkout remains guest-based and WhatsApp-first; this setup does not
enable online payments or customer accounts.

## 1. Create the Supabase project

1. Create a Supabase project in an account controlled by AWN Multitrade.
2. In **Project Settings → API**, copy the project URL and the
   **publishable** key (or legacy `anon` key).
3. Never use a `service_role` or secret key in this website. The publishable
   key is visible in the browser; Row Level Security is the security boundary.

## 2. Create the database and image policies

Run the SQL in
`supabase/migrations/202610290001_shared_bookshop_backend.sql` in the
Supabase SQL Editor. It creates the tables and policies. Then run
`supabase/seed.sql` once to add the website's 74 original books. The seed
preserves manager-edited prices and stock when re-run.

Check **Authentication → Settings** and disable public sign-ups. Create each
manager account yourself from the Supabase dashboard. Edit the new user's
**app metadata** to include:

```json
{ "role": "manager" }
```

Do not set this as user metadata; users can change their own user metadata.
The RLS policies grant management access only to authenticated accounts with
the server-controlled app-metadata role. Sign in once after adding the role to
refresh the login token.

## 3. Connect the website

Edit `backend-config.js` and set your project URL and publishable key:

```js
window.AWN_BACKEND_CONFIG = {
  supabaseUrl: "https://YOUR-PROJECT.supabase.co",
  supabasePublishableKey: "YOUR-PUBLISHABLE-KEY"
};
```

This configuration is public by design. Never put a database password or
service-role / secret key in this file. Keep the Supabase policy migration in
place before publishing the configuration. The public catalogue and image
bucket are readable by shoppers; only managers can change books, store
settings, or images. Guests can submit enquiries but cannot read them.

Do not publish the site as a live shop while this configuration is blank. The
blank configuration intentionally preserves the previous local-browser mode;
catalogue edits in that mode are device-local and do not have Supabase manager
authentication.

Deploy the complete website folder, including both asset folders, to HTTPS.
The configuration is deliberately left blank until your project is ready.
When Supabase is configured, connection failures are shown rather than
silently switching to local data.

If this browser has catalogue or store changes from the previous local-only
version, sign in as a manager, open **Store settings**, and choose **Import
this device’s saved changes**. Review the confirmation carefully: matching
book IDs and store settings are overwritten with this device's saved values.
The import does not modify enquiries. Run it from the browser that contains
the changes you want to keep.

## 4. Go-live checks

- Sign in as a manager and add a test book and cover image.
- Open the public site in a private browser window and confirm the book and
  cover appear without signing in.
- Submit a test enquiry. Confirm it appears under **Store settings → Recent
  enquiries**, and that WhatsApp opens with the matching order.
- Confirm a signed-out visitor cannot edit books or read enquiries.
- Enter stock quantities only when they have been checked. An enquiry does not
  reserve or decrement stock; confirm each order and update stock manually.
- Use a private HTTPS domain and keep regular database backups enabled.
- Customer name, phone, book request, and optional note are stored as an
  enquiry so the shop can respond. Managers can permanently delete enquiries
  from the admin view; establish a retention routine and promptly honour
  deletion requests. Avoid requesting sensitive personal information.
- Before advertising the order form broadly, add a CAPTCHA and server-side
  rate limiting (for example through a Supabase Edge Function). Row-level
  policies and the form's honeypot validate submissions but are not a complete
  defence against automated spam.

The Supabase dashboard, not the public storefront, is the trusted place for
creating manager accounts or changing account roles.
