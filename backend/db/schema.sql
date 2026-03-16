-- Car Wash Booking System - PostgreSQL Schema
-- Run this file to create the database tables

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  fname VARCHAR(50) NOT NULL,
  lname VARCHAR(50) NOT NULL,
  email VARCHAR(200) UNIQUE NOT NULL,
  password VARCHAR(200) NOT NULL,
  dob DATE NOT NULL,
  city VARCHAR(50) NOT NULL,
  mobile VARCHAR(13) NOT NULL,
  role INTEGER NOT NULL DEFAULT 1,  -- 1=user, 2=admin, 3=provider
  status INTEGER NOT NULL DEFAULT 0, -- 0=inactive, 1=active
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS otp (
  id SERIAL PRIMARY KEY,
  otp VARCHAR(10) NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMP NOT NULL,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS vehicle_list (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  status SMALLINT NOT NULL DEFAULT 1,
  delete_flag SMALLINT NOT NULL DEFAULT 0,
  date_created TIMESTAMP NOT NULL DEFAULT NOW(),
  date_updated TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  service_name VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  is_active SMALLINT NOT NULL DEFAULT 1,
  provider_id INTEGER REFERENCES provider(id) ON DELETE CASCADE,
  is_global SMALLINT NOT NULL DEFAULT 1  -- 1=global (admin), 0=provider-specific
);

CREATE TABLE IF NOT EXISTS price_list (
  id SERIAL PRIMARY KEY,
  provider_id INTEGER NOT NULL REFERENCES provider(id) ON DELETE CASCADE,
  service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  vehicle_id INTEGER NOT NULL REFERENCES vehicle_list(id) ON DELETE CASCADE,
  price NUMERIC(15,2) NOT NULL DEFAULT 0.00,
  status INTEGER NOT NULL DEFAULT 1,
  UNIQUE(provider_id, service_id, vehicle_id)
);

CREATE TABLE IF NOT EXISTS provider (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  address VARCHAR(300) NOT NULL,
  mobile1 VARCHAR(20) NOT NULL,
  mobile2 VARCHAR(20),
  email VARCHAR(200) NOT NULL,
  password VARCHAR(200) NOT NULL,
  gst VARCHAR(20),
  map TEXT,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS bookinglist (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  service_id INTEGER NOT NULL REFERENCES services(id),
  provider_id INTEGER NOT NULL REFERENCES provider(id),
  vehicle_type_id INTEGER NOT NULL REFERENCES vehicle_list(id),
  schedule TIMESTAMP NOT NULL,
  total_amount NUMERIC(15,2) NOT NULL,
  status INTEGER NOT NULL DEFAULT 0,  -- 0=pending, 1=confirmed, 2=cancelled
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS feedback (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider_id INTEGER REFERENCES provider(id) ON DELETE SET NULL,
  rating INTEGER DEFAULT 5,
  message VARCHAR(500) NOT NULL,
  subject VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Seed default admin user (password: admin123)
INSERT INTO users (fname, lname, email, password, dob, city, mobile, role, status)
VALUES ('Admin', 'User', 'admin@carwash.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '1990-01-01', 'Ahmedabad', '9999999999', 2, 1)
ON CONFLICT DO NOTHING;

-- Seed sample vehicle
INSERT INTO vehicle_list (name, status, delete_flag) VALUES ('2 Wheeler', 1, 0) ON CONFLICT DO NOTHING;
INSERT INTO vehicle_list (name, status, delete_flag) VALUES ('4 Wheeler (Hatchback)', 1, 0) ON CONFLICT DO NOTHING;
INSERT INTO vehicle_list (name, status, delete_flag) VALUES ('4 Wheeler (Sedan)', 1, 0) ON CONFLICT DO NOTHING;
INSERT INTO vehicle_list (name, status, delete_flag) VALUES ('SUV', 1, 0) ON CONFLICT DO NOTHING;

-- Seed sample services
INSERT INTO services (service_name, description, is_active) VALUES ('Exterior Washing', 'Complete exterior car wash with premium soap and rinse', 1) ON CONFLICT DO NOTHING;
INSERT INTO services (service_name, description, is_active) VALUES ('Foam Washing', 'High-pressure foam wash for deep cleaning', 1) ON CONFLICT DO NOTHING;
INSERT INTO services (service_name, description, is_active) VALUES ('Interior Cleaning', 'Full interior vacuum and cleaning service', 1) ON CONFLICT DO NOTHING;
INSERT INTO services (service_name, description, is_active) VALUES ('Touchless Car Wash', 'No-contact automated wash for scratch-free cleaning', 1) ON CONFLICT DO NOTHING;
