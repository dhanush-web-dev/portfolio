-- Run this inside your portfolio database.
-- (Or just run:  npm run db:init   -- it does everything for you.)
-- Manual way:  CREATE DATABASE portfolio;  USE portfolio;  then run this file.

CREATE TABLE IF NOT EXISTS projects (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(150) NOT NULL,
  `type`      VARCHAR(50)  NOT NULL,
  description TEXT         NOT NULL,
  stack       JSON         NOT NULL,
  code_url    VARCHAR(255) NULL,
  note        VARCHAR(100) NULL,
  sort_order  INT          NOT NULL DEFAULT 0,
  is_visible  TINYINT(1)   NOT NULL DEFAULT 1,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL,
  message     TEXT         NOT NULL,
  ip_hash     CHAR(64)     NULL,
  is_read     TINYINT(1)   NOT NULL DEFAULT 0,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_messages_created (created_at)
);

CREATE TABLE IF NOT EXISTS page_views (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  event       VARCHAR(30)  NOT NULL,
  path        VARCHAR(200) NOT NULL,
  user_agent  VARCHAR(255) NULL,
  ip_hash     CHAR(64)     NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_views_created (created_at)
);
