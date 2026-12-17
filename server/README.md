# Portfolio server (Node + Express + MySQL)

This is the backend for your portfolio. Your React app already calls these routes, so **you do not need to change `App.jsx`**.

| Route | What it does | Used by |
|---|---|---|
| `GET /api/projects` | Sends your projects from the database | `<Projects />` |
| `POST /api/contact` | Saves a message from the contact form | `<Contact />` |
| `POST /api/track` | Counts one page view per visit | `<App />` |
| `GET /api/messages` | Shows saved messages (needs your admin key) | you |
| `GET /api/stats` | Shows views and message count (needs admin key) | you |
| `GET /api/health` | Checks that the server and database work | you |

## Folder layout

Put the `server` folder **next to** your `client` folder:

```
portfolio - 1/
├── client/      ← your React app (already there)
└── server/      ← this folder
```

## Setup (one time)

1. **Start MySQL** (XAMPP → Start MySQL, or the MySQL Windows service).
2. Open a terminal in the `server` folder and run:
   ```
   npm install
   copy .env.example .env
   ```
3. Open `.env` and set `DB_USER` and `DB_PASSWORD` to your MySQL login.
   (With XAMPP the user is `root` and the password is empty.) Also change `ADMIN_KEY` and `IP_SALT` to any long random text.
4. Create the database, the tables and your 3 projects:
   ```
   npm run db:init
   ```
   You should see `✔ Database "portfolio" and tables are ready`. It is safe to run again; it never creates duplicates.

## Run it every day

Use **two terminals**:

```
# terminal 1 (in /server)
npm run dev

# terminal 2 (in /client)
npm run dev
```

Open http://localhost:5173. The contact form now saves to the database.

## See your messages

**Option A: browser/Postman.** Open `http://localhost:5000/api/messages` with the header `x-admin-key: <your ADMIN_KEY>`. In PowerShell:
```
curl.exe -H "x-admin-key: YOUR_KEY" http://localhost:5000/api/messages
```

**Option B: MySQL Workbench / phpMyAdmin.**
```sql
SELECT * FROM portfolio.contact_messages ORDER BY id DESC;
```

## Add or edit a project (no code change needed)

```sql
INSERT INTO portfolio.projects (title, `type`, description, stack, code_url, note, sort_order)
VALUES ('My New Project', 'Frontend', 'What it does.', JSON_ARRAY('React.js','CSS3'),
        'https://github.com/you/repo', NULL, 3);
```
Hide one without deleting: `UPDATE projects SET is_visible = 0 WHERE id = 2;`
Refresh the website and it appears.

## Tables

- `projects`: title, type, description, stack (JSON list), code_url, note, sort_order, is_visible
- `contact_messages`: name, email, message, is_read, created_at (IP is stored only as a salted hash)
- `page_views`: event, path, user_agent, ip_hash, created_at

## Built-in protection

- All queries use `?` placeholders, so SQL injection does not work (tested).
- Contact form is limited to 5 messages per 15 minutes per visitor.
- Input is validated again on the server (the browser check alone is not enough).
- `/api/messages` and `/api/stats` are locked behind your `ADMIN_KEY`.
- `helmet` adds safe HTTP headers; CORS only allows your own site.

## Going live later

1. In `/client` run `npm run build`. If `client/dist` exists, this server serves your website **and** the API from one address.
2. On your host set the same values as `.env` (use a **new** strong `ADMIN_KEY`), set `CLIENT_ORIGIN` to your real domain, and set `TRUST_PROXY=1` if the host sits behind a proxy.
3. Free/cheap MySQL options: Railway, Aiven, PlanetScale-compatible hosts, or any shared hosting with MySQL.

## Troubleshooting

| Message | Fix |
|---|---|
| `ECONNREFUSED` | MySQL is not running. Start it. |
| `Access denied for user` | Wrong `DB_USER` / `DB_PASSWORD` in `.env`. |
| Contact form shows "error" | The server is not running, or run `npm run db:init` first. |
| `Unknown database` | Run `npm run db:init`. |
