# Co-Note

1. Install Node.js 22 and PostgreSQL.
2. Create a database: `createdb -U postgres conote` (or create `conote` in pgAdmin).
3. Copy `.env.example` to `.env` and fill in your password and a secret.
4. Run `npm install`, then `npm run dev`.
5. Open http://localhost:3000

Tables and starter courses are created when the server starts.

## Deploying (Neon and Render)

1. Create a Neon project and copy its connection string.
2. Push this folder to a GitHub repository.
3. On Render, create a Web Service from the repository.
4. Build command: `npm install && npm run build`. Start command: `npm start`.
5. Add environment variables `DATABASE_URL` (from Neon) and `JWT_SECRET`.
