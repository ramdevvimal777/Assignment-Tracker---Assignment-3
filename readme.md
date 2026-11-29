# Assignment Tracker

A web application for managing coursework, built for INFR3120 Assignment 3.

## Student Information
- Name: Ramdev Vimal
- Student ID: 101040467
- Live Website: https://assignment-tracker-qzcp.onrender.com/assignments
- GitHub Repository: https://github.com/ramdevvimal777/Assignment-Tracker---Assignment-3

## Features
- Home page with shared navigation and footer
- Public listing of all assignments
- Add, edit, and delete assignments
- Confirmation before deletion
- Track course, due date, description, and status
- Responsive Bootstrap design
- MongoDB Atlas database storage

## Technologies
Node.js, Express, EJS, MongoDB Atlas, Mongoose, Bootstrap, and dotenv.

## Run Locally
1. Download or clone this repository.
2. Run `npm install`.
3. Create a `.env` file in the project root:

   PORT=3000
   MONGODB_URL=your_mongodb_atlas_connection_string

4. Allow your IP address in MongoDB Atlas network access.
5. Run `npm start`.
6. Open http://localhost:3000.

Use `npm run dev` for development with automatic restarts.

## Project Structure
- `server.js` — starts the server
- `config/` — Express and database configuration
- `models/` — assignment schema
- `routes/` — page routes and CRUD operations
- `views/` — EJS pages and shared partials
- `public/` — custom CSS and browser JavaScript

## Security
Database credentials are stored in `.env`. Both `.env` and
`node_modules/` are excluded from Git using `.gitignore`.

This is a public classroom demo with shared assignment records.

## Credits
- Adapted from the instructor-provided **CRUD Part-1** project.
- Bootstrap: https://getbootstrap.com/
- Custom styling: `public/content/app.css`.

## Deployment
Hosted on Render with MongoDB Atlas.

- Build command: `npm install`
- Start command: `npm start`
- Environment variable: `MONGODB_URL` configured privately in Render.