-- =====================================================================
-- Hasiru Agricultural Equipment Rental Platform - MariaDB Schema
-- Database: hasiru_db
-- Engine: InnoDB (utf8mb4)
--
-- Usage:
--   mysql -u root -p < database/schema.sql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS hasiru_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hasiru_db;

-- ---------------------------------------------------------------------
-- 1. users
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  user_id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('Farmer', 'Equipment Owner', 'Admin') NOT NULL DEFAULT 'Farmer',
  address VARCHAR(500) DEFAULT NULL,
  chc_id INT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_users_email (email),
  INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2. chc_centres
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS chc_centres (
  chc_id INT NOT NULL AUTO_INCREMENT,
  centre_name VARCHAR(150) NOT NULL,
  address VARCHAR(500) NOT NULL,
  district VARCHAR(120) DEFAULT NULL,
  state VARCHAR(100) NOT NULL DEFAULT 'Karnataka',
  latitude DECIMAL(10, 7) DEFAULT NULL,
  longitude DECIMAL(10, 7) DEFAULT NULL,
  contact_number VARCHAR(50) DEFAULT NULL,
  map_link VARCHAR(500) DEFAULT NULL,
  distance_label VARCHAR(50) DEFAULT 'Nearby',
  image_url VARCHAR(500) DEFAULT NULL,
  operating_hours VARCHAR(100) DEFAULT '6:00 AM - 6:00 PM',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (chc_id),
  UNIQUE KEY uq_chc_centre_name (centre_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3. equipment_categories
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS equipment_categories (
  category_id INT NOT NULL AUTO_INCREMENT,
  category_name VARCHAR(100) NOT NULL,
  description VARCHAR(500) DEFAULT NULL,
  PRIMARY KEY (category_id),
  UNIQUE KEY uq_equipment_categories_name (category_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4. equipment
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS equipment (
  equipment_id INT NOT NULL AUTO_INCREMENT,
  owner_id INT NOT NULL,
  chc_id INT DEFAULT NULL,
  category_id INT NOT NULL,
  equipment_name VARCHAR(200) NOT NULL,
  description TEXT DEFAULT NULL,
  brand VARCHAR(100) DEFAULT NULL,
  model_number VARCHAR(100) DEFAULT NULL,
  equipment_type VARCHAR(150) DEFAULT NULL,
  rental_price DECIMAL(10, 2) NOT NULL,
  price_unit ENUM('hour', 'day', 'acre') NOT NULL DEFAULT 'hour',
  image_url VARCHAR(500) DEFAULT NULL,
  availability_status ENUM('available', 'rented', 'maintenance') NOT NULL DEFAULT 'available',
  location VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (equipment_id),
  INDEX idx_equipment_owner_id (owner_id),
  INDEX idx_equipment_chc_id (chc_id),
  INDEX idx_equipment_category_id (category_id),
  INDEX idx_equipment_status (availability_status),
  CONSTRAINT chk_equipment_price CHECK (rental_price >= 0),
  CONSTRAINT fk_equipment_owner
    FOREIGN KEY (owner_id) REFERENCES users (user_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_equipment_chc
    FOREIGN KEY (chc_id) REFERENCES chc_centres (chc_id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_equipment_category
    FOREIGN KEY (category_id) REFERENCES equipment_categories (category_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 5. rental_requests
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rental_requests (
  request_id INT NOT NULL AUTO_INCREMENT,
  equipment_id INT NOT NULL,
  requester_id INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  rental_duration INT NOT NULL DEFAULT 1,
  total_price DECIMAL(10, 2) NOT NULL,
  request_status ENUM('pending', 'accepted', 'declined', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (request_id),
  INDEX idx_rentals_equipment_id (equipment_id),
  INDEX idx_rentals_requester_id (requester_id),
  INDEX idx_rentals_status (request_status),
  CONSTRAINT chk_rental_dates CHECK (end_date >= start_date),
  CONSTRAINT chk_rental_duration CHECK (rental_duration > 0),
  CONSTRAINT chk_rental_total_price CHECK (total_price >= 0),
  CONSTRAINT fk_rentals_equipment
    FOREIGN KEY (equipment_id) REFERENCES equipment (equipment_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_rentals_requester
    FOREIGN KEY (requester_id) REFERENCES users (user_id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 6. equipment_reviews
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS equipment_reviews (
  review_id INT NOT NULL AUTO_INCREMENT,
  equipment_id INT NOT NULL,
  user_id INT NOT NULL,
  rating TINYINT NOT NULL,
  comment TEXT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (review_id),
  INDEX idx_reviews_equipment_id (equipment_id),
  INDEX idx_reviews_user_id (user_id),
  CONSTRAINT chk_review_rating CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT fk_reviews_equipment
    FOREIGN KEY (equipment_id) REFERENCES equipment (equipment_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_reviews_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
