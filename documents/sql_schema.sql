-- AEVO OIL Analytics & Alert System SQL Database Schema
-- Compatible with PostgreSQL, MySQL, SQLite, Cloud SQL, Neon, Supabase

-- 1. Configuration Table (Stores live system & user alert configurations)
CREATE TABLE IF NOT EXISTS system_config (
    config_key VARCHAR(50) PRIMARY KEY,
    threshold_thb DECIMAL(5,2) DEFAULT 0.50,
    notify_line BOOLEAN DEFAULT TRUE,
    line_channel_token TEXT,
    line_user_id VARCHAR(100),
    notify_email BOOLEAN DEFAULT TRUE,
    email_address VARCHAR(255) DEFAULT 'puttikorn@live.com',
    target_fuels JSON,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert Default System Configuration
INSERT INTO system_config (
    config_key, threshold_thb, notify_line, line_channel_token, line_user_id, notify_email, email_address, target_fuels
) VALUES (
    'default', 0.50, TRUE, '', '', TRUE, 'puttikorn@live.com', '["g95", "e20", "diesel_b7", "diesel_b10", "diesel_b20"]'
) ON DUPLICATE KEY UPDATE config_key=config_key;


-- 2. Alert Logs Table (Stores live alert dispatch history & audit logs)
CREATE TABLE IF NOT EXISTS alert_logs (
    id VARCHAR(100) PRIMARY KEY,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    log_type VARCHAR(50) NOT NULL, -- 'LINE_MESSAGING_API' | 'EMAIL' | 'SYSTEM'
    status VARCHAR(50) NOT NULL,   -- 'SENT_LINE_MESSAGING_API' | 'SENT_REAL_EMAIL' | 'ACTIVE'
    fuel_name VARCHAR(100) NOT NULL,
    price_change DECIMAL(5,2) NOT NULL,
    new_price DECIMAL(5,2) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert Sample Initial Audit Log
INSERT INTO alert_logs (
    id, log_type, status, fuel_name, price_change, new_price, message
) VALUES (
    'log-init-1', 'SYSTEM', 'ACTIVE', 'Gasohol 95 & Diesel B7/B10/B20', 0.50, 36.69, 'ระบบติดตามราคาน้ำมัน AEVO OIL และ SQL Server-Side API พร้อมทำงาน'
);
