# Revtak Demo access server

This package serves the Revtak **simulation** UI behind MongoDB-backed user access. No bank account or payment service is connected.

## Configure and run

1. In MongoDB Atlas, create a database user (username + password) with read/write access to the `cashapp` database, and allow the IP address where this app server will run under **Network Access**. The cluster/database connection details alone are not enough: the app needs that database user's credentials and an allowed network address. The app creates its collections and indexes automatically at startup.
2. Install packages: `npm install`.
3. Copy `.env.example` to `.env`. Set `MONGO_URI` to the Atlas **Drivers** connection string, replacing the placeholders with your database username, database password, cluster hostname, and database name (`cashapp`). URL-encode special characters in the database username/password. Set `SESSION_SECRET` to a random value from `openssl rand -base64 48`, and set the admin username in `ADMIN_USERNAME`.
4. Generate a bcrypt hash for the admin password with `npm run hash-admin-password -- 'your-new-long-unique-password'`; put the resulting hash in `ADMIN_PASSWORD_HASH`. For the login you requested, supply the requested password to this local command (do not put it in a source file). Do not put raw passwords or the MongoDB URI in source files or commits. If any pasted credential was real, rotate it in MongoDB Atlas before use.
5. In MongoDB Atlas, allow this server's IP to connect. Start with `npm start` and open `http://localhost:8080`.

The local application server connects to MongoDB at startup; on Vercel, it connects on the first API request and reuses the connection for warm requests. It writes user accounts, session hashes and failed-login lockouts to MongoDB. In short, MongoDB requires the cluster hostname, database name, a database user's username/password, and Atlas network access; the app also needs a session secret and admin username/password hash.

## Deploy on Vercel

This app has a Vercel Express entry point at `src/index.js`. Push the project files to the connected GitHub repository, making sure `.env` and `node_modules` are not uploaded. In Vercel, set the project **Root Directory** to the folder containing `package.json` and `src/index.js`. Add these Environment Variables in **Project Settings → Environment Variables** for Production (and Preview if needed): `MONGO_URI`, `SESSION_SECRET`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD_HASH`. Copy their values from your local `.env` without sharing them in chat. Redeploy the latest commit, then open the assigned `.vercel.app` domain. Do not deploy this as a static-only site.

For public hosting, enable HTTPS, set `NODE_ENV=production`, keep environment variables in the hosting provider's secret settings and configure a restrictive Atlas IP allowlist. This app intentionally refuses to start without the environment configuration.

## Account management

Admins can create accounts with 10 min, 30 min, 1 hour, 1 day, 7 day, 1 month, 3 month or custom duration; search and delete accounts; and add or subtract an hour from expiry. The dashboard shows total, active, expired and expiring soon counts. Customer passwords are bcrypt hashed and cannot be viewed again. Expiry is checked on every authenticated API request. The login page includes a password reveal control and expandable admin contact links. Customer login shows the remaining time at the top left for three seconds.

## Security notes

- Login uses HttpOnly, SameSite=Strict session cookies, random tokens stored only as SHA-256 hashes, a 12-hour session maximum, and login/API rate limits.
- Five incorrect attempts for a username lock that username for one minute; attempts and lockout timestamps are stored in MongoDB. A successful login clears the counter.
- A new login replaces the account's prior active session, so only one device/session can stay signed in per account.
- MongoDB stores customer password hashes, usernames and expiry timestamps. Admin password is supplied as a bcrypt hash through the environment.
- The browser app's local profile/preferences are demo-only settings and are not used for authentication.
- The service worker does not cache API responses or navigation documents, so an offline cached page cannot act as an authenticated session.
