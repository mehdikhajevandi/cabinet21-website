# Cabinet21 website — Cloudflare Workers Free

The Vite site and inbox run on the same HTTPS origin. Cloudflare D1 stores the messages privately; the public website does not expose them.

## Deploy
1. From the Cloudflare Workers & Pages dashboard, import the GitHub repository and select the branch containing this configuration. Keep the Workers Free plan selected.
2. Build: `npm run build`. Deploy: `npx wrangler deploy`. The config provisions the D1 database if needed.
3. In the Worker Settings → Variables and Secrets, add the secret `ADMIN_INBOX_KEY` (24–200 characters, choose a strong password unique to this site). Never commit the password, send it in chat, or define it as a client/Vite variable. Save and deploy the Worker.
4. Open `/admin` on the deployed workers.dev URL and enter that password. The first authenticated request (or valid form submission) creates the D1 table automatically.
5. Verify a synthetic contact submission, authenticated retrieval, and that a request without credentials receives 401. Do not put actual customer details into a test.

The contact form fails closed when storage or the admin secret is missing. The old Vercel deployment is unaffected. The free plan has usage limits; do not enable paid services without approval.

To run automated local checks: `node --test worker.test.mjs` and `npm run build`.
