
import "dotenv/config";
import mysql from "mysql2/promise";
import { readFileSync } from "node:fs";

export const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "test@123",
  database: process.env.DB_NAME || "portfolio",

  ssl: process.env.DB_HOST
    ? {
        ca: readFileSync("/etc/secrets/ca.pem", "utf8"),
        rejectUnauthorized: true,
      }
    : undefined,
};

export const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4",
});
