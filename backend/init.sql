-- Create URLs Table
CREATE TABLE IF NOT EXISTS urls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  short_code VARCHAR(10) UNIQUE NOT NULL,
  original_url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP,
  click_count INT DEFAULT 0
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_short_code ON urls(short_code);
CREATE INDEX IF NOT EXISTS idx_expires_at ON urls(expires_at);

-- Insert sample data (optional)
-- INSERT INTO urls (id, short_code, original_url, created_at) 
-- VALUES (gen_random_uuid(), 'test123', 'https://www.example.com', NOW());
