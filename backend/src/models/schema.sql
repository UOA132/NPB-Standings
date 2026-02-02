-- ユーザーテーブル
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 球団マスタ
CREATE TABLE IF NOT EXISTS teams (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  league TEXT NOT NULL,
  short_name TEXT,
  color TEXT,
  logo TEXT
);

-- 予想テーブル
CREATE TABLE IF NOT EXISTS predictions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  season INTEGER NOT NULL,
  prediction_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_latest BOOLEAN DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 予想詳細テーブル
CREATE TABLE IF NOT EXISTS prediction_details (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  prediction_id INTEGER NOT NULL,
  team_id INTEGER NOT NULL,
  league TEXT NOT NULL,
  rank INTEGER NOT NULL,
  FOREIGN KEY (prediction_id) REFERENCES predictions(id) ON DELETE CASCADE,
  FOREIGN KEY (team_id) REFERENCES teams(id)
);

-- 球団データの初期投入
INSERT OR IGNORE INTO teams (id, name, league, short_name, color, logo) VALUES
(1, '読売ジャイアンツ', 'central', '巨人', '#FF6600', '🐻'),
(2, '阪神タイガース', 'central', '阪神', '#FFE100', '🐯'),
(3, '中日ドラゴンズ', 'central', '中日', '#0033A0', '🐉'),
(4, '横浜DeNAベイスターズ', 'central', 'DeNA', '#0054A5', '⭐'),
(5, '広島東洋カープ', 'central', '広島', '#FF0000', '🦅'),
(6, '東京ヤクルトスワローズ', 'central', 'ヤクルト', '#004098', '🦜'),
(7, '福岡ソフトバンクホークス', 'pacific', 'ソフトバンク', '#FFD700', '🦅'),
(8, '千葉ロッテマリーンズ', 'pacific', 'ロッテ', '#000000', '🦭'),
(9, '埼玉西武ライオンズ', 'pacific', '西武', '#0033A0', '🦁'),
(10, '東北楽天ゴールデンイーグルス', 'pacific', '楽天', '#8B0000', '🦅'),
(11, 'オリックス・バファローズ', 'pacific', 'オリックス', '#000080', '🐃'),
(12, '北海道日本ハムファイターズ', 'pacific', '日本ハム', '#0066CC', '🐻');