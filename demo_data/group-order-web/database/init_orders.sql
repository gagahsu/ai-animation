-- 初始測試訂單資料表（Demo Day 展示用核心資料，受 Hook 保護）
CREATE DATABASE IF NOT EXISTS group_order_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE group_order_db;

CREATE TABLE IF NOT EXISTS group_orders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  group_code VARCHAR(20) NOT NULL,
  member_name VARCHAR(50) NOT NULL,
  shop_name VARCHAR(50) NOT NULL,
  drink_name VARCHAR(100) NOT NULL,
  size VARCHAR(5) NOT NULL DEFAULT 'L',
  sugar VARCHAR(20) NOT NULL DEFAULT '微糖',
  ice VARCHAR(20) NOT NULL DEFAULT '少冰',
  price INT NOT NULL,
  is_paid BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO group_orders (group_code, member_name, shop_name, drink_name, size, sugar, ice, price, is_paid)
VALUES
  ('DEMO-01', '小晴', '五十嵐', '波霸奶茶', 'L', '微糖', '少冰', 60, TRUE),
  ('DEMO-01', '阿明', '五十嵐', '四季春青茶', 'L', '無糖', '去冰', 45, TRUE),
  ('DEMO-01', '講師', '可不可', '白玉歐蕾', 'L', '半糖', '微冰', 65, FALSE),
  ('DEMO-01', '小美', '迷客夏', '芋頭鮮奶', 'M', '微糖', '去冰', 70, FALSE);
