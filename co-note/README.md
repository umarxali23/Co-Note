# Co-Note

Co-Note is a study-notes website for university students. Notes are shared in course workspaces, where classmates vote on them and discuss them in threaded comments. Each student also has a private My Space for their own notes.

Built for CS344 Web Engineering. Stack: React, Node.js with Express, PostgreSQL, JWT.

## Setup and run

1. Install Node.js 22 or newer and PostgreSQL.
2. Create an empty database named `conote` (`createdb -U postgres conote`, or use pgAdmin).
3. Copy `.env.example` to `.env`, then set your PostgreSQL password in `DATABASE_URL` and any long random text as `JWT_SECRET`.
4. Run `npm install`, then `npm run dev`.
5. Open http://localhost:3000

The tables and four starter courses are created automatically when the server starts (`server/schema.sql`).

## Sample data (optional)

After the server has started once, run `database/seed.sql` against the `conote` database. In pgAdmin, open the Query Tool on `conote`, load the file and run it. From a terminal: `psql -U postgres -d conote -f database/seed.sql`.

It adds five demo accounts (the demo space "Web Engineering" owned by aisha can be joined with the code `CONOTE01`) (`aisha`, `bilal`, `sara`, `hamza` and `mariam`, each `@conote.test`, all with password `demo1234`), about 7 notes in every course, comments, replies, votes, course owners and a My Space. It can be run more than once.

## Project structure

- `client/`: React source, bundled into `public/app.js` by esbuild (`npm run build`)
- `public/`: HTML, CSS, fonts and the generated bundle
- `server/`: Express API, SQL queries and the database schema
- `database/seed.sql`: sample data

## Deploying (Neon and Render)

1. Create a Neon project and copy its connection string.
2. Push this folder to a GitHub repository.
3. On Render, create a Web Service from the repository.
4. Build command: `npm install && npm run build`. Start command: `npm start`.
5. Add environment variables `DATABASE_URL` (from Neon) and `JWT_SECRET`.
