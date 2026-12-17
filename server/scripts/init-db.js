// Creates the database, the tables, and your 3 projects (only if empty).
// Run once:  npm run db:init
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import { dbConfig } from "../db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const { database, ...server } = dbConfig;

const projects = [
  {
    title: "E-Commerce Web Application",
    type: "In progress",
    description:
      "A shopping platform with product listing, product selection and separate buyer, seller and administrator areas. Built from reusable React components for desktop and mobile.",
    stack: ["React.js", "JavaScript", "HTML5", "CSS3", "Node.js", "MySQL"],
    code_url: "https://github.com/dhane2e/WEB-FILES",
    note: null,
  },
  {
    title: "ICU Remote Monitoring Dashboard",
    type: "Healthcare",
    description:
      "Real-time patient monitoring for hospital dashboards. Streams ECG, SPO2, NIBP, respiration, pulse and temperature, with alerts when values turn abnormal.",
    stack: ["Node.js", "Express.js", "Socket.IO", "REST APIs", "HL7", "MySQL"],
    code_url: null,
    note: "Company project",
  },
  {
    title: "Laboratory Reporting Interface",
    type: "Healthcare",
    description:
      "Moves lab analyzer results into hospital systems automatically, with parameter mapping, retry handling and validation.",
    stack: ["Node.js", "REST APIs", "HL7", "ASTM", "RS232", "MySQL"],
    code_url: null,
    note: "Company project",
  },
];

let conn;
try {
  conn = await mysql.createConnection({ ...server, multipleStatements: true });
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4`);
  await conn.query(`USE \`${database}\``);
  await conn.query(fs.readFileSync(path.join(__dirname, "../schema.sql"), "utf8"));
  console.log(`✔ Database "${database}" and tables are ready`);

  const [[{ n }]] = await conn.query("SELECT COUNT(*) AS n FROM projects");
  if (n === 0) {
    for (const [i, p] of projects.entries()) {
      await conn.query(
        "INSERT INTO projects (title, `type`, description, stack, code_url, note, sort_order) VALUES (?,?,?,?,?,?,?)",
        [p.title, p.type, p.description, JSON.stringify(p.stack), p.code_url, p.note, i]
      );
    }
    console.log(`✔ Added ${projects.length} projects`);
  } else {
    console.log(`• Projects table already has ${n} rows, so nothing was added`);
  }
} catch (err) {
  console.error("✘ Setup failed:", err.message);
  if (err.code === "ER_ACCESS_DENIED_ERROR") console.error("  → Check DB_USER and DB_PASSWORD in your .env file.");
  if (err.code === "ECONNREFUSED") console.error("  → MySQL is not running. Start it (XAMPP / MySQL service) and try again.");
  process.exitCode = 1;
} finally {
  if (conn) await conn.end();
}
