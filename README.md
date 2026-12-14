#portfolio

A MERN portfolio starter with a React/Vite frontend and Express/Mongoose contact API.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173. Vite forwards /api requests to Express on port 5000.
Local media imports are disabled unless SYNC_LOCAL_MEDIA=true.

## Contact form

Set the following in a local .env or in the Vercel project environment, then restart or redeploy.
Keep credentials server-side.

- RESEND_API_KEY enables email to zlekhit@gmail.com. For the default Resend test sender, use an account registered to that address. Otherwise set CONTACT_FROM to a verified sender.
- MONGODB_URI enables storage in the messages collection. Leave it empty for email only.

With both enabled, storage happens first. Retrying after an email failure may create another record.
With neither enabled, the API returns 503 and the visitor can open a prefilled email draft.

Run node --test for the simulated delivery checks.
