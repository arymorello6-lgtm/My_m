-- MySQL 8+ / MariaDB 10.5+
CREATE DATABASE IF NOT EXISTS my_m CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE my_m;

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(40)  NOT NULL,
  display_name  VARCHAR(40)  NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  avatar_url    VARCHAR(500) NULL,
  avatar_seed   VARCHAR(32)  NULL,
  avatar_color  CHAR(7)      NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_username (username)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64)     NOT NULL PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  expires_at DATETIME     NOT NULL,
  KEY idx_sessions_user (user_id),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS memories (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  title       VARCHAR(120) NOT NULL,
  memory_date DATE         NOT NULL,
  description TEXT         NOT NULL,
  category    VARCHAR(40)  NOT NULL,
  favorite    BOOLEAN      NOT NULL DEFAULT FALSE,
  photo       MEDIUMBLOB   NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_memories_user_date (user_id, memory_date),
  CONSTRAINT fk_memories_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS greeting_cards (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  recipient  VARCHAR(120)  NOT NULL DEFAULT '',
  message    VARCHAR(1500) NOT NULL,
  signature  VARCHAR(100)  NOT NULL DEFAULT '',
  theme      VARCHAR(20)   NOT NULL DEFAULT 'violet',
  headline   VARCHAR(80)   NOT NULL DEFAULT '',
  highlight  VARCHAR(20)   NOT NULL DEFAULT '',
  layout     VARCHAR(20)   NOT NULL DEFAULT 'classique',
  photo      MEDIUMBLOB    NULL,
  created_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_cards_user (user_id, created_at),
  CONSTRAINT fk_cards_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
