# Dhanush M – Portfolio (React + Node + MySQL)

```
portfolio/
├── client/   React website (Vite)
├── server/   Node + Express API + MySQL
└── package.json   (one command to run both)
```

## First-time setup
1. Install Node.js and start MySQL (XAMPP → Start MySQL).
2. In this folder run:
   ```
   npm run install:all
   ```
3. Create the settings file and fill it in:
   ```
   copy server\.env.example server\.env
   ```
   Open `server\.env`, set `DB_USER`, `DB_PASSWORD` (XAMPP: root + empty password), and change `ADMIN_KEY` and `IP_SALT` to long random text.
4. Create the database, tables and your projects:
   ```
   npm run db:init
   ```
5. Put your resume PDF in `client\public\` named `Dhanush_M_Frontend_Developer.pdf`.

## Every day
```
npm run dev
```
Open http://localhost:5173  (API runs on http://localhost:5000).

More details (viewing messages, adding projects, going live, troubleshooting) are in `server/README.md`.
