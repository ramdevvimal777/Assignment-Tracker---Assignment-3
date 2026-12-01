# Assignment Tracker

A web application for managing coursework, built for INFR3120 Assignment 3.

## Student Information
- Name: Ramdev Vimal
- Student ID: 101040467
- Original CRUD deployment (main branch): https://assignment-tracker-qzcp.onrender.com/assignments
- GitHub Repository: https://github.com/ramdevvimal777/Assignment-Tracker---Assignment-3

## Features
- Home page with shared navigation and footer
- Public listing of all assignments
- Google and GitHub login; first sign-in creates an account
- Add, edit, and delete assignments only while signed in
- MongoDB-backed login sessions and logout
- Confirmation before deletion
- Track course, due date, description, and status
- Responsive Bootstrap design
- MongoDB Atlas database storage

## Technologies
Node.js, Express, EJS, MongoDB Atlas, Mongoose, Bootstrap, dotenv, Passport, express-session, and connect-mongo.

## Run Locally

1. Clone the repository and switch to the `authentication` branch.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in your real values:

```ini
PORT=3000
NODE_ENV=development
MONGODB_URL=your_mongodb_connection_string
BASE_URL=http://localhost:3000
SESSION_SECRET=your_random_secret_at_least_32_characters
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
GITHUB_CLIENT_ID=your_github_oauth_client_id
GITHUB_CLIENT_SECRET=your_github_oauth_client_secret
```

Generate a session secret with:

```sh
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

4. Allow your computer's public IP in your MongoDB Atlas project IP access list.
5. Run `npm start`, or `npm run dev` for automatic restarts.
6. Open `http://localhost:3000`, matching BASE_URL exactly.

The server waits for the assignment database and session store before listening.
If Atlas cannot be reached, startup exits with a short connection error.
A provider with missing credentials is unavailable on the login page; both
providers must be configured and tested for the completed assignment.

### Provider registration

Google: create a Web application OAuth client with this authorized redirect URI:

```text
http://localhost:3000/auth/google/callback
```

GitHub: register an OAuth App with homepage `http://localhost:3000` and callback:

```text
http://localhost:3000/auth/github/callback
```

Google and GitHub issue different credentials. Do not copy one provider's values
into the other's settings. Keep Google's secret when it is first displayed;
Google may not show it again. Configure permitted test users if Google restricts
the app to a testing audience.

## Project Structure
- `server.js` — starts the server
- `config/` — Express and database configuration
- `models/` — assignment schema and provider user records
- `middleware/` — authentication guard
- `routes/` — page routes and CRUD operations
- `views/` — EJS pages and shared partials
- `public/` — custom CSS and browser JavaScript

## Security
Database credentials are stored in `.env`. Both `.env` and
`node_modules/` are excluded from Git using `.gitignore`.

This is a classroom demo with shared assignment records. Anyone can read the
list; any authenticated user can add, edit, and delete records. Records are not
private to their creator. Google/GitHub passwords and OAuth access tokens are
not stored. Accounts are identified by provider plus provider ID.

OAuth state protects login callbacks. Mutating requests must have the same
Origin as BASE_URL. Session cookies are HttpOnly and SameSite=Lax, and are Secure
in production. Logout destroys the server-side session.

## Credits
- Adapted from the instructor-provided **CRUD Part-1** project.
- Bootstrap: https://getbootstrap.com/
- Custom styling: `public/content/app.css`.

## Deployment

The existing Render link above is the original CRUD deployment. The authentication
branch has not been deployed by this change.

To keep the original assignment online, use a separate Render web service for
the `authentication` branch:

- Build command: `npm ci`
- Start command: `npm start`
- Set `NODE_ENV=production` and `BASE_URL=https://YOUR-AUTH-SERVICE.onrender.com`.
- Set all database, session, Google, and GitHub values from the example above
  privately in Render; do not upload `.env`.
- Register `BASE_URL/auth/google/callback` with Google.
- Use a separate GitHub OAuth App with `BASE_URL/auth/github/callback` for production.
- Allow the Render service's outbound IPs in Atlas.
- Use a separate MongoDB database name if the authentication assignment should
  not share data with the original public CRUD deployment.

### Verification

Check both locally and on Render:

1. Signed out: Home, Assignments, Login, and Register open.
2. Add/Edit/Delete routes require a login, including direct POST requests.
3. Google and GitHub each complete sign-in and return to Assignments.
4. Signed in: create a test assignment, edit it, and delete it.
5. Logout hides modification controls and blocks protected routes again.
6. Invalid dates, missing required fields, deleted records, and unknown pages
   show appropriate errors.

The live Atlas connection passed after the current public IP was
added to its access list. Live Home, Assignments, Login, and Register requests
returned HTTP 200, and both OAuth start routes redirected to their providers.
Real Google and GitHub sign-ins both returned to Assignments successfully.
The protected Add Assignment page opened for both signed-in sessions. GitHub
logout returned to Home, and accessing Add afterward redirected to Login.
Repeat these real sign-in checks on the authentication Render deployment.

### Authentication references

- Google Passport strategy: https://www.passportjs.org/packages/passport-google-oauth20/
- GitHub Passport strategy: https://www.passportjs.org/packages/passport-github2/
- Express sessions: https://expressjs.com/en/resources/middleware/session.html
- MongoDB session store: https://github.com/jdesboeufs/connect-mongo
- Atlas connection troubleshooting: https://www.mongodb.com/docs/atlas/troubleshoot-connection/
- Authentication integration and debugging assisted by OpenAI Codex.
