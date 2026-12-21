import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { pool } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 5000);

if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY) || 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
const allowedOrigins = [
  "http://localhost:5173",
  "https://portfolio-xqm5.vercel.app"
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  }
}));
app.use(express.json({ limit: "10kb" }));

/* ---------- helpers ---------- */
const hashIp = (ip) =>
  crypto.createHash("sha256").update(`${process.env.IP_SALT || "salt"}:${ip || ""}`).digest("hex");

// MySQL returns JSON columns as objects, MariaDB returns them as text. Handle both.
const parseStack = (v) => {
  if (Array.isArray(v)) return v;
  try { return JSON.parse(v); } catch { return []; }
};

const clean = (v, max) => String(v ?? "").trim().slice(0, max);

const adminOnly = (req, res, next) => {
  const key = process.env.ADMIN_KEY;
  const sent = req.get("x-admin-key") || "";
  const ok =
    key && sent.length === key.length &&
    crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(key));
  if (!ok) return res.status(401).json({ error: "Unauthorized" });
  next();
};

const contactLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many messages. Please try again later." },
});
const trackLimit = rateLimit({ windowMs: 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });

/* ---------- routes ---------- */
app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, database: "connected" });
  } catch {
    res.status(503).json({ ok: false, database: "unreachable" });
  }
});

// Used by <Projects /> in App.jsx
app.get("/api/projects", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT title, `type`, description, stack, code_url, note FROM projects WHERE is_visible = 1 ORDER BY sort_order, id"
    );
    res.json(rows.map((r) => ({ ...r, stack: parseStack(r.stack) })));
  } catch (err) {
    console.error("GET /api/projects:", err.message);
    res.status(500).json({ error: "Could not load projects" });
  }
});

// Used by the contact form in <Contact /> (same rules as the form: name, valid email, 10-600 chars)
app.post("/api/contact", contactLimit, async (req, res) => {
  const name = clean(req.body?.name, 100);
  const email = clean(req.body?.email, 150);
  const message = clean(req.body?.message, 600);

  if (!name || !/^\S+@\S+\.\S+$/.test(email) || message.length < 10) {
    return res.status(400).json({ error: "Please fill in name, a valid email, and a message of at least 10 characters." });
  }
  try {
    await pool.query(
      "INSERT INTO contact_messages (name, email, message, ip_hash) VALUES (?,?,?,?)",
      [name, email, message, hashIp(req.ip)]
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    console.error("POST /api/contact:", err.message);
    res.status(500).json({ error: "Could not save your message" });
  }
});

// Page-view counter, called once per visit from <App />
app.post("/api/track", trackLimit, async (req, res) => {
  const event = clean(req.body?.event, 30) || "view";
  const p = clean(req.body?.path, 200) || "/";
  try {
    await pool.query(
      "INSERT INTO page_views (event, path, user_agent, ip_hash) VALUES (?,?,?,?)",
      [event, p, clean(req.get("user-agent"), 255), hashIp(req.ip)]
    );
  } catch (err) {
    console.error("POST /api/track:", err.message);
  }
  res.status(204).end();
});

/* ---------- admin (needs the x-admin-key header) ---------- */
app.get("/api/messages", adminOnly, async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, email, message, is_read, created_at FROM contact_messages ORDER BY id DESC LIMIT 100"
    );
    res.json(rows);
  } catch (err) {
    console.error("GET /api/messages:", err.message);
    res.status(500).json({ error: "Could not load messages" });
  }
});

app.get("/api/stats", adminOnly, async (_req, res) => {
  try {
    const [[s]] = await pool.query(
      `SELECT COUNT(*) AS total_views,
              COALESCE(SUM(created_at >= CURDATE()), 0) AS views_today,
              COUNT(DISTINCT ip_hash) AS unique_visitors
         FROM page_views`
    );
    const [[m]] = await pool.query(
      "SELECT COUNT(*) AS messages, COALESCE(SUM(is_read = 0), 0) AS unread FROM contact_messages"
    );
    res.json({
      total_views: Number(s.total_views),
      views_today: Number(s.views_today),
      unique_visitors: Number(s.unique_visitors),
      messages: Number(m.messages),
      unread: Number(m.unread),
    });
  } catch (err) {
    console.error("GET /api/stats:", err.message);
    res.status(500).json({ error: "Could not load stats" });
  }
});

/* ---------- optional: serve the built React app (after `npm run build` in /client) ---------- */
const dist = path.resolve(__dirname, "../client/dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

process.on("unhandledRejection", (err) => console.error("Unhandled rejection:", err));

app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));
