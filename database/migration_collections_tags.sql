-- =============================================
-- Migration: Add Collections, Tags & Favorites (Snipit-style)
-- Run this ONCE after schema.sql if you already have the app installed.
-- If you get "Duplicate column" errors, the migration was already applied.
-- =============================================

-- Collections: group snippets into lists (like Snipit)
CREATE TABLE IF NOT EXISTS collections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add new columns to snippets (run one at a time; ignore error if column exists)
ALTER TABLE snippets ADD COLUMN collection_id INT NULL AFTER user_id;
ALTER TABLE snippets ADD COLUMN is_favorite TINYINT(1) DEFAULT 0 AFTER collection_id;
ALTER TABLE snippets ADD COLUMN tags JSON NULL AFTER is_favorite;

ALTER TABLE snippets
    ADD CONSTRAINT fk_snippets_collection
    FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE SET NULL;

CREATE INDEX idx_snippets_favorite ON snippets(is_favorite);
CREATE INDEX idx_snippets_collection ON snippets(collection_id);
